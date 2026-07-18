import type { InitializePaymentInput, InitializePaymentResult, PaymentStatusResult, ProviderConfig } from './types';
import { normalizeKenyanPhone } from './mpesa';

/**
 * Integration with PayHero Kenya (https://payhero.co.ke) - an M-Pesa/SasaPay
 * aggregator that fronts STK push requests to a registered payment channel.
 * Docs: https://docs.payhero.co.ke
 *
 * Provider config expected shape:
 *  - api_public_key -> PayHero API Username
 *  - api_secret_key -> PayHero API Password
 *  - merchant_id     -> Registered Payment Channel ID
 *  - config.provider -> 'm-pesa' | 'sasapay' (defaults to 'm-pesa')
 *  - config.credential_id -> optional, for branded STK pushes with your own Daraja creds
 */

const BASE_URL = 'https://backend.payhero.co.ke/api/v2';

function authHeader(provider: ProviderConfig): string {
  const username = provider.api_public_key;
  const password = provider.api_secret_key;

  if (!username || !password) {
    throw new Error('PayHero API username/password are not configured for this provider');
  }

  return `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
}

function getChannelId(provider: ProviderConfig): number {
  const channelId = provider.merchant_id || provider.config?.channel_id;
  if (!channelId) throw new Error('PayHero payment channel ID is not configured for this provider');
  return Number(channelId);
}

export async function initializePayheroPayment(
  input: InitializePaymentInput
): Promise<InitializePaymentResult> {
  if (!input.phone) {
    throw new Error('Phone number is required to initiate a PayHero STK push');
  }

  const provider = input.provider;

  const response = await fetch(`${BASE_URL}/payments`, {
    method: 'POST',
    headers: {
      Authorization: authHeader(provider),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(input.amount),
      phone_number: normalizeKenyanPhone(input.phone),
      channel_id: getChannelId(provider),
      provider: provider.config?.provider || 'm-pesa',
      external_reference: input.reference,
      customer_name: input.name || undefined,
      callback_url: input.callbackUrl,
      credential_id: provider.config?.credential_id || undefined,
    }),
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.error_message || data.message || 'PayHero STK push failed');
  }

  return {
    mode: 'push',
    reference: data.reference || input.reference,
    providerRequestId: data.CheckoutRequestID || null,
    message: 'Enter your M-Pesa PIN on your phone to complete payment.',
  };
}

export async function checkPayheroStatus(
  provider: ProviderConfig,
  reference: string
): Promise<PaymentStatusResult> {
  const response = await fetch(`${BASE_URL}/transaction-status?reference=${encodeURIComponent(reference)}`, {
    method: 'GET',
    headers: { Authorization: authHeader(provider) },
  });

  const data = await response.json();

  const rawStatus = (data.status || data.transaction_status || '').toString().toUpperCase();

  if (rawStatus === 'SUCCESS' || rawStatus === 'COMPLETED') {
    return { status: 'success', raw: data };
  }
  if (rawStatus === 'FAILED') {
    return { status: 'failed', raw: data };
  }
  if (rawStatus === 'CANCELLED' || rawStatus === 'CANCELED') {
    return { status: 'cancelled', raw: data };
  }

  return { status: 'pending', raw: data };
}

export async function checkPayheroBalance(provider: ProviderConfig): Promise<number> {
  try {
    const channelId = getChannelId(provider);
    const response = await fetch(`${BASE_URL}/payment_channels/${channelId}`, {
      method: 'GET',
      headers: { Authorization: authHeader(provider) },
    });

    const data = await response.json();
    return data.balance_plain?.balance ?? data.balance ?? 0;
  } catch (error) {
    console.error('PayHero balance check error:', error);
    return 0;
  }
}
