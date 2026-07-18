import type { InitializePaymentInput, InitializePaymentResult, PaymentStatusResult, ProviderConfig } from './types';

const PAYSTACK_API_BASE = 'https://api.paystack.co';

function secretKeyFor(provider: ProviderConfig): string {
  const secretKey = provider.api_secret_key || process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    throw new Error('Paystack secret key is not configured for this provider');
  }
  return secretKey;
}

async function paystackRequest<T = any>(
  path: string,
  secretKey: string,
  options: { method?: string; body?: Record<string, unknown> } = {}
): Promise<T> {
  const response = await fetch(`${PAYSTACK_API_BASE}${path}`, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();
  return data as T;
}

export async function initializePaystackPayment(
  input: InitializePaymentInput
): Promise<InitializePaymentResult> {
  if (!input.email) {
    throw new Error('Email is required to initialize a Paystack payment');
  }

  const secretKey = secretKeyFor(input.provider);
  const amountInSubunit = Math.round(input.amount * 100);

  const initialization = await paystackRequest<{
    status: boolean;
    message?: string;
    data: { authorization_url: string; reference: string };
  }>('/transaction/initialize', secretKey, {
    method: 'POST',
    body: {
      amount: amountInSubunit,
      email: input.email,
      currency: input.currency,
      reference: input.reference,
      metadata: input.metadata || {},
      callback_url: input.callbackUrl,
    },
  });

  if (!initialization.status) {
    throw new Error(initialization.message || 'Paystack payment initialization failed');
  }

  return {
    mode: 'redirect',
    authorizationUrl: initialization.data.authorization_url,
    reference: initialization.data.reference,
  };
}

export async function checkPaystackStatus(
  provider: ProviderConfig,
  reference: string
): Promise<PaymentStatusResult> {
  const secretKey = secretKeyFor(provider);
  const result = await paystackRequest<{
    status: boolean;
    data?: { status?: string };
  }>(`/transaction/verify/${encodeURIComponent(reference)}`, secretKey);

  if (!result.status) {
    return { status: 'failed', raw: result };
  }

  const gatewayStatus = result.data?.status;
  const status =
    gatewayStatus === 'success' ? 'success' : gatewayStatus === 'abandoned' ? 'cancelled' : gatewayStatus === 'failed' ? 'failed' : 'pending';

  return { status, raw: result.data };
}

export async function checkPaystackBalance(provider: ProviderConfig): Promise<number> {
  try {
    const secretKey = secretKeyFor(provider);
    const response = await paystackRequest<{
      status: boolean;
      data?: Array<{ currency: string; balance: number }>;
    }>('/balance', secretKey);

    if (response.status && response.data) {
      const match = response.data.find((b) => b.currency === provider.currency);
      return match ? match.balance / 100 : 0;
    }

    return 0;
  } catch (error) {
    console.error('Paystack balance check error:', error);
    return 0;
  }
}
