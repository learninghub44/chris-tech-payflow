import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { getProviderById, getDefaultProvider } from '@/lib/payments';
import { checkPaystackStatus } from '@/lib/payments/paystack';
import { finalizePaymentSuccess, finalizePaymentFailure } from '@/lib/payments/fulfillment';
import type { ProviderConfig } from '@/lib/payments/types';

export async function POST(request: NextRequest) {
  try {
    const { reference } = await request.json();

    if (!reference) {
      return NextResponse.json({ error: 'Reference is required' }, { status: 400 });
    }

    const supabase = await createServerClient();
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('*')
      .eq('reference', reference)
      .single();

    if (existingPayment?.status === 'success') {
      return NextResponse.json({ success: true, payment: existingPayment });
    }

    const provider = existingPayment?.provider_id
      ? await getProviderById(existingPayment.provider_id)
      : await getDefaultProvider();

    if (!provider) {
      return NextResponse.json({ error: 'No payment provider configured' }, { status: 400 });
    }

    // Verification against the gateway is currently wired for Paystack's redirect/popup
    // flow. M-Pesa / Payhero push payments are confirmed via /api/payments/status polling
    // and their respective webhook handlers instead.
    const verification = await checkPaystackStatus(provider as unknown as ProviderConfig, reference);

    if (verification.status !== 'success') {
      if (verification.status === 'failed' || verification.status === 'cancelled') {
        await finalizePaymentFailure(reference, verification.raw, verification.status);
      }
      return NextResponse.json({ error: 'Payment verification failed', status: verification.status }, { status: 400 });
    }

    const paymentData = verification.raw;

    const payment = await finalizePaymentSuccess({
      reference,
      amount: paymentData.amount / 100,
      currency: paymentData.currency,
      customerName: paymentData.customer?.metadata?.name || existingPayment?.customer_name || null,
      customerEmail: paymentData.customer?.email || existingPayment?.customer_email || null,
      customerPhone: paymentData.customer?.phone || existingPayment?.customer_phone || null,
      paymentMethod: paymentData.channel || 'paystack',
      gatewayResponse: paymentData,
    });

    return NextResponse.json({ success: true, payment });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    );
  }
}
