import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { getProviderBySlug } from '@/lib/payments/providers';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-paystack-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    // Verify webhook signature against the secret key configured in Settings,
    // falling back to the env var only if no key has been saved there yet.
    const provider = await getProviderBySlug('paystack');
    const paystackSecretKey = provider?.api_secret_key || process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      return NextResponse.json({ error: 'Paystack is not configured' }, { status: 500 });
    }

    const hash = crypto
      .createHmac('sha512', paystackSecretKey)
      .update(body)
      .digest('hex');

    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    // Log webhook event
    const supabase = createServiceClient();
    await supabase.from('webhook_events').insert({
      event_type: event.event,
      payload: event,
      processed: false,
    });

    // Handle different event types
    switch (event.event) {
      case 'charge.success':
        await handleChargeSuccess(event.data);
        break;
      case 'charge.failed':
        await handleChargeFailed(event.data);
        break;
      case 'transfer.success':
        await handleTransferSuccess(event.data);
        break;
      case 'transfer.failed':
        await handleTransferFailed(event.data);
        break;
      default:
        console.log('Unhandled event type:', event.event);
    }

    // Mark webhook as processed
    await supabase
      .from('webhook_events')
      .update({ processed: true, processed_at: new Date().toISOString() })
      .eq('payload->>reference', event.data.reference);

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function handleChargeSuccess(data: any) {
  const supabase = createServiceClient();

  // Check if payment already exists
  const { data: existingPayment } = await supabase
    .from('payments')
    .select('*')
    .eq('reference', data.reference)
    .single();

  if (existingPayment && existingPayment.status === 'success') {
    return; // Already processed
  }

  // Create or update customer
  let customerId = null;
  if (data.customer) {
    const { data: customer } = await supabase
      .from('customers')
      .upsert({
        email: data.customer.email,
        full_name: data.customer?.metadata?.name || null,
        phone: data.customer?.phone || null,
        total_payments: 1,
        total_amount: data.amount / 100,
        last_payment_date: new Date().toISOString(),
      })
      .select()
      .single();

    customerId = customer?.id;
  }

  // Update or create payment
  const { data: payment } = await supabase
    .from('payments')
    .upsert({
      reference: data.reference,
      amount: data.amount / 100,
      currency: data.currency,
      customer_id: customerId,
      customer_name: data.customer?.metadata?.name || null,
      customer_email: data.customer?.email || null,
      customer_phone: data.customer?.phone || null,
      payment_method: data.channel,
      gateway_response: data,
      status: 'success',
      paid_at: data.paid_at || new Date().toISOString(),
    })
    .select()
    .single();

  // Create transaction
  const { data: transaction } = await supabase
    .from('transactions')
    .insert({
      payment_id: payment?.id,
      reference: data.reference,
      amount: data.amount / 100,
      currency: data.currency,
      customer_id: customerId,
      payment_method: data.channel,
      gateway_response: data,
      status: 'success',
    })
    .select()
    .single();

  // Generate receipt
  const receiptNumber = `RCT-${Date.now()}`;
  await supabase.from('receipts').insert({
    receipt_number: receiptNumber,
    payment_id: payment?.id,
    transaction_id: transaction?.id,
    customer_name: data.customer?.metadata?.name || null,
    amount: data.amount / 100,
    currency: data.currency,
    payment_method: data.channel,
    date: new Date().toISOString(),
    status: 'success',
  });

  // Send receipt email (implement with Resend)
  // await sendReceiptEmail(customerId, receiptNumber);
}

async function handleChargeFailed(data: any) {
  const supabase = createServiceClient();

  await supabase
    .from('payments')
    .update({
      status: 'failed',
      gateway_response: data,
    })
    .eq('reference', data.reference);
}

async function handleTransferSuccess(data: any) {
  // Handle transfer success if needed
  console.log('Transfer success:', data);
}

async function handleTransferFailed(data: any) {
  // Handle transfer failure if needed
  console.log('Transfer failed:', data);
}
