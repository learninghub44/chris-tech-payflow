import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { finalizePaymentSuccess, finalizePaymentFailure } from '@/lib/payments/fulfillment';

/**
 * Safaricom Daraja sends the STK Push result here as CallBackURL.
 * Docs: https://developer.safaricom.co.ke/APIs/MpesaExpressSimulate
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const callback = body?.Body?.stkCallback;

    if (!callback) {
      return NextResponse.json({ error: 'Malformed callback payload' }, { status: 400 });
    }

    const supabase = await createServerClient();

    // Always log the raw event for auditing/debugging.
    await supabase.from('webhook_events').insert({
      event_type: callback.ResultCode === 0 ? 'charge_success' : 'charge_failed',
      payload: body,
      processed: false,
    });

    const checkoutRequestId = callback.CheckoutRequestID;

    // Find the pending payment we created when the STK push was initiated.
    const { data: payment } = await supabase
      .from('payments')
      .select('*')
      .eq('gateway_response->>provider_request_id', checkoutRequestId)
      .single();

    if (!payment) {
      console.warn('M-Pesa callback for unknown CheckoutRequestID:', checkoutRequestId);
      return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    if (callback.ResultCode === 0) {
      const items: Array<{ Name: string; Value: any }> = callback.CallbackMetadata?.Item || [];
      const get = (name: string) => items.find((i) => i.Name === name)?.Value;

      await finalizePaymentSuccess({
        reference: payment.reference,
        amount: Number(get('Amount')) || payment.amount,
        currency: payment.currency,
        customerName: payment.customer_name,
        customerEmail: payment.customer_email,
        customerPhone: get('PhoneNumber')?.toString() || payment.customer_phone,
        paymentMethod: 'mpesa',
        gatewayResponse: {
          ...callback,
          mpesa_receipt_number: get('MpesaReceiptNumber'),
          transaction_date: get('TransactionDate'),
        },
      });
    } else {
      const status = callback.ResultCode === 1032 ? 'cancelled' : 'failed';
      await finalizePaymentFailure(payment.reference, callback, status);
    }

    await supabase
      .from('webhook_events')
      .update({ processed: true, processed_at: new Date().toISOString() })
      .eq('payload->Body->stkCallback->>CheckoutRequestID', checkoutRequestId);

    // Safaricom expects this exact acknowledgement shape.
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error: any) {
    console.error('M-Pesa webhook error:', error);
    // Still acknowledge so Safaricom doesn't endlessly retry a payload we can't parse.
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
}
