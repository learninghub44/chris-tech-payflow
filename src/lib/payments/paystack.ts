import type { InitializePaymentInput, InitializePaymentResult, PaymentStatusResult, ProviderConfig } from './types';

// @ts-ignore - paystack package has no bundled types
const paystackSdk = require('paystack');

function client(provider: ProviderConfig) {
  const secretKey = provider.api_secret_key || process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    throw new Error('Paystack secret key is not configured for this provider');
  }
  return paystackSdk(secretKey);
}

export async function initializePaystackPayment(
  input: InitializePaymentInput
): Promise<InitializePaymentResult> {
  if (!input.email) {
    throw new Error('Email is required to initialize a Paystack payment');
  }

  const paystack = client(input.provider);
  const amountInSubunit = Math.round(input.amount * 100);

  const initialization = await paystack.transaction.initialize({
    amount: amountInSubunit,
    email: input.email,
    currency: input.currency,
    reference: input.reference,
    metadata: input.metadata || {},
    callback_url: input.callbackUrl,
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
  const paystack = client(provider);
  const result = await paystack.transaction.verify(reference);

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
    const paystack = client(provider);
    const response = await paystack.balance.get();

    if (response.status && response.data) {
      const match = response.data.find((b: any) => b.currency === provider.currency);
      return match ? parseFloat(match.balance) / 100 : 0;
    }

    return 0;
  } catch (error) {
    console.error('Paystack balance check error:', error);
    return 0;
  }
}
