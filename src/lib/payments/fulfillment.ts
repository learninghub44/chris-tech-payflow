import { createServerClient } from '@/lib/supabase/server';

interface FinalizeSuccessInput {
  reference: string;
  amount: number;
  currency: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  paymentMethod: string;
  gatewayResponse: any;
}

/**
 * Marks a payment as successful, creates the customer/transaction/receipt
 * records, and bumps the parent payment link's usage count. Idempotent -
 * safe to call from both webhook handlers and client-side status polling.
 */
export async function finalizePaymentSuccess(input: FinalizeSuccessInput) {
  const supabase = await createServerClient();

  const { data: existingPayment } = await supabase
    .from('payments')
    .select('*')
    .eq('reference', input.reference)
    .single();

  if (existingPayment?.status === 'success') {
    return existingPayment; // already processed
  }

  let customerId: string | null = null;
  if (input.customerEmail || input.customerPhone) {
    const { data: customer } = await supabase
      .from('customers')
      .upsert(
        {
          email: input.customerEmail || null,
          phone: input.customerPhone || null,
          full_name: input.customerName || null,
          total_payments: 1,
          total_amount: input.amount,
          last_payment_date: new Date().toISOString(),
        },
        { onConflict: 'email' }
      )
      .select()
      .single();
    customerId = customer?.id || null;
  }

  const { data: payment, error: paymentError } = await supabase
    .from('payments')
    .update({
      customer_id: customerId,
      payment_method: input.paymentMethod,
      gateway_response: input.gatewayResponse,
      status: 'success',
      paid_at: new Date().toISOString(),
    })
    .eq('reference', input.reference)
    .select()
    .single();

  if (paymentError) throw paymentError;

  const { data: transaction } = await supabase
    .from('transactions')
    .insert({
      payment_id: payment?.id,
      provider_id: payment?.provider_id || null,
      reference: input.reference,
      amount: input.amount,
      currency: input.currency,
      customer_id: customerId,
      payment_method: input.paymentMethod,
      gateway_response: input.gatewayResponse,
      status: 'success',
    })
    .select()
    .single();

  const receiptNumber = `RCT-${Date.now()}`;
  await supabase.from('receipts').insert({
    receipt_number: receiptNumber,
    payment_id: payment?.id,
    transaction_id: transaction?.id,
    customer_name: input.customerName || null,
    amount: input.amount,
    currency: input.currency,
    payment_method: input.paymentMethod,
    date: new Date().toISOString(),
    status: 'success',
  });

  if (payment?.payment_link_id) {
    const { data: link } = await supabase
      .from('payment_links')
      .select('usage_count')
      .eq('id', payment.payment_link_id)
      .single();
    if (link) {
      await supabase
        .from('payment_links')
        .update({ usage_count: (link.usage_count || 0) + 1 })
        .eq('id', payment.payment_link_id);
    }
  }

  return payment;
}

export async function finalizePaymentFailure(reference: string, gatewayResponse: any, status: 'failed' | 'cancelled' = 'failed') {
  const supabase = await createServerClient();
  await supabase
    .from('payments')
    .update({ status, gateway_response: gatewayResponse })
    .eq('reference', reference);
}
