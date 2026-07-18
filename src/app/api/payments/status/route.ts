import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { checkPaymentStatus, getProviderById } from '@/lib/payments';
import { finalizePaymentSuccess, finalizePaymentFailure } from '@/lib/payments/fulfillment';
import type { ProviderConfig } from '@/lib/payments/types';

export async function GET(request: NextRequest) {
  try {
    const reference = request.nextUrl.searchParams.get('reference');
    if (!reference) {
      return NextResponse.json({ error: 'reference is required' }, { status: 400 });
    }

    const supabase = await createServerClient();
    const { data: payment, error } = await supabase
      .from('payments')
      .select('*')
      .eq('reference', reference)
      .single();

    if (error || !payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    // Already resolved - nothing more to do.
    if (payment.status !== 'pending') {
      return NextResponse.json({ status: payment.status });
    }

    if (!payment.provider_id) {
      return NextResponse.json({ status: payment.status });
    }

    const provider = await getProviderById(payment.provider_id);
    if (!provider) {
      return NextResponse.json({ status: payment.status });
    }

    const providerRequestId = (payment.gateway_response as any)?.provider_request_id || null;
    const result = await checkPaymentStatus(provider as unknown as ProviderConfig, reference, providerRequestId);

    if (result.status === 'success') {
      await finalizePaymentSuccess({
        reference,
        amount: payment.amount,
        currency: payment.currency,
        customerName: payment.customer_name,
        customerEmail: payment.customer_email,
        customerPhone: payment.customer_phone,
        paymentMethod: provider.provider_type,
        gatewayResponse: result.raw,
      });
    } else if (result.status === 'failed' || result.status === 'cancelled') {
      await finalizePaymentFailure(reference, result.raw, result.status);
    }

    return NextResponse.json({ status: result.status });
  } catch (error: any) {
    console.error('Payment status check error:', error);
    return NextResponse.json({ error: 'Failed to check payment status' }, { status: 500 });
  }
}
