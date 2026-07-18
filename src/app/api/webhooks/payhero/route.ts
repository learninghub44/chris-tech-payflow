import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { finalizePaymentSuccess, finalizePaymentFailure } from '@/lib/payments/fulfillment';

/**
 * PayHero forwards the M-Pesa STK push result to the callback_url supplied
 * when the payment was initiated. The exact payload shape can vary slightly
 * by integration type, so this handler reads defensively across the field
 * names PayHero is known to use.
 * Docs: https://docs.payhero.co.ke
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // PayHero nests the underlying M-Pesa result under `response` for some
    // integrations, and sends it flat for others.
    const data = body?.response || body;

    const supabase = await createServerClient();

    const status = (data.status || data.Status || data.transaction_status || '').toString().toUpperCase();
    const isSuccess = status === 'SUCCESS' || status === 'COMPLETED' || data.ResultCode === 0;

    await supabase.from('webhook_events').insert({
      event_type: isSuccess ? 'charge_success' : 'charge_failed',
      payload: body,
      processed: false,
    });

    const reference: string | undefined =
      data.external_reference || data.reference || data.merchant_reference || body.external_reference;

    if (!reference) {
      console.warn('PayHero callback missing a reference to match against:', body);
      return NextResponse.json({ received: true });
    }

    const { data: payment } = await supabase
      .from('payments')
      .select('*')
      .eq('reference', reference)
      .single();

    if (!payment) {
      console.warn('PayHero callback for unknown reference:', reference);
      return NextResponse.json({ received: true });
    }

    if (isSuccess) {
      await finalizePaymentSuccess({
        reference: payment.reference,
        amount: Number(data.amount || data.Amount) || payment.amount,
        currency: payment.currency,
        customerName: payment.customer_name,
        customerEmail: payment.customer_email,
        customerPhone: data.phone_number?.toString() || payment.customer_phone,
        paymentMethod: 'payhero',
        gatewayResponse: data,
      });
    } else {
      const cancelled = status === 'CANCELLED' || status === 'CANCELED';
      await finalizePaymentFailure(payment.reference, data, cancelled ? 'cancelled' : 'failed');
    }

    await supabase
      .from('webhook_events')
      .update({ processed: true, processed_at: new Date().toISOString() })
      .eq('payload->>reference', reference);

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('PayHero webhook error:', error);
    return NextResponse.json({ received: true });
  }
}
