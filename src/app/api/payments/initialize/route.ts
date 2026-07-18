import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { generateReference } from '@/lib/utils';
import { initializePayment, getDefaultProvider, getProviderById, getProviderBySlug } from '@/lib/payments';
import type { ProviderConfig } from '@/lib/payments/types';

export async function POST(request: NextRequest) {
  try {
    const { amount, email, phone, name, providerId, providerSlug, paymentLinkId, metadata } = await request.json();

    if (!amount) {
      return NextResponse.json({ error: 'Amount is required' }, { status: 400 });
    }

    let provider: ProviderConfig | null = null;
    if (providerId) provider = await getProviderById(providerId);
    else if (providerSlug) provider = await getProviderBySlug(providerSlug);
    else provider = await getDefaultProvider();

    if (!provider || !provider.is_active) {
      return NextResponse.json({ error: 'No active payment provider is available' }, { status: 400 });
    }

    if (provider.provider_type === 'paystack' && !email) {
      return NextResponse.json({ error: 'Email is required for card payments' }, { status: 400 });
    }

    if ((provider.provider_type === 'mpesa' || provider.provider_type === 'payhero') && !phone) {
      return NextResponse.json({ error: 'Phone number is required for M-Pesa payments' }, { status: 400 });
    }

    const reference = generateReference();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const result = await initializePayment({
      provider,
      amount: Number(amount),
      currency: provider.currency,
      email,
      phone,
      name,
      reference,
      metadata: metadata || {},
      callbackUrl:
        provider.provider_type === 'paystack'
          ? `${appUrl}/pay/callback`
          : provider.provider_type === 'mpesa'
          ? `${appUrl}/api/webhooks/mpesa`
          : `${appUrl}/api/webhooks/payhero`,
    });

    const supabase = await createServerClient();
    await supabase.from('payments').insert({
      reference: result.reference,
      payment_link_id: paymentLinkId || null,
      provider_id: provider.id,
      amount: Number(amount),
      currency: provider.currency,
      customer_name: name || null,
      customer_email: email || null,
      customer_phone: phone || null,
      payment_method: provider.provider_type,
      gateway_response:
        result.mode === 'push'
          ? { provider_request_id: result.providerRequestId, message: result.message }
          : null,
      status: 'pending',
    });

    if (result.mode === 'redirect') {
      return NextResponse.json({
        success: true,
        mode: 'redirect',
        authorization_url: result.authorizationUrl,
        reference: result.reference,
        public_key: provider.api_public_key,
      });
    }

    return NextResponse.json({
      success: true,
      mode: 'push',
      reference: result.reference,
      provider_request_id: result.providerRequestId,
      message: result.message,
    });
  } catch (error: any) {
    console.error('Payment initialization error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment initialization failed' },
      { status: 500 }
    );
  }
}
