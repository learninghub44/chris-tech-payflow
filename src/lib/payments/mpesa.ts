import type { InitializePaymentInput, InitializePaymentResult, PaymentStatusResult, ProviderConfig } from './types';

/**
 * Direct integration with Safaricom's Daraja API (Lipa Na M-Pesa Online / STK Push).
 * Docs: https://developer.safaricom.co.ke/APIs/MpesaExpressSimulate
 *
 * Provider config expected shape (stored per-row in payment_providers.config / dedicated columns):
 *  - api_public_key   -> Daraja Consumer Key
 *  - api_secret_key   -> Daraja Consumer Secret
 *  - merchant_id      -> Business Shortcode (Paybill/Till)
 *  - webhook_secret   -> Passkey (used to build the STK password, not a webhook HMAC secret here)
 *  - config.passkey   -> optional alternate location for the Passkey
 */

function baseUrl(provider: ProviderConfig) {
  return provider.api_environment === 'live'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

function getPasskey(provider: ProviderConfig): string {
  const passkey = provider.webhook_secret || provider.config?.passkey;
  if (!passkey) throw new Error('M-Pesa Passkey is not configured for this provider');
  return passkey;
}

function getShortcode(provider: ProviderConfig): string {
  const shortcode = provider.merchant_id || provider.config?.shortcode;
  if (!shortcode) throw new Error('M-Pesa Shortcode is not configured for this provider');
  return shortcode;
}

function timestamp(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return (
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

/** Normalizes phone numbers like 07XXXXXXXX or +254XXXXXXXXX to 254XXXXXXXXX. */
export function normalizeKenyanPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  if (digits.startsWith('7') || digits.startsWith('1')) return `254${digits}`;
  return digits;
}

async function getAccessToken(provider: ProviderConfig): Promise<string> {
  const consumerKey = provider.api_public_key;
  const consumerSecret = provider.api_secret_key;

  if (!consumerKey || !consumerSecret) {
    throw new Error('M-Pesa Consumer Key/Secret are not configured for this provider');
  }

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  const response = await fetch(`${baseUrl(provider)}/oauth/v1/generate?grant_type=client_credentials`, {
    method: 'GET',
    headers: { Authorization: `Basic ${auth}` },
  });

  if (!response.ok) {
    throw new Error(`M-Pesa auth failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.access_token;
}

export async function initializeMpesaPayment(
  input: InitializePaymentInput
): Promise<InitializePaymentResult> {
  if (!input.phone) {
    throw new Error('Phone number is required to initiate an M-Pesa STK push');
  }

  const provider = input.provider;
  const shortcode = getShortcode(provider);
  const passkey = getPasskey(provider);
  const ts = timestamp();
  const password = Buffer.from(`${shortcode}${passkey}${ts}`).toString('base64');
  const phone = normalizeKenyanPhone(input.phone);

  const accessToken = await getAccessToken(provider);

  const response = await fetch(`${baseUrl(provider)}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: ts,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(input.amount),
      PartyA: phone,
      PartyB: shortcode,
      PhoneNumber: phone,
      CallBackURL: input.callbackUrl,
      AccountReference: input.reference.slice(0, 12),
      TransactionDesc: (input.metadata?.description || 'Payment').toString().slice(0, 13),
    }),
  });

  const data = await response.json();

  if (!response.ok || data.ResponseCode !== '0') {
    throw new Error(data.errorMessage || data.ResponseDescription || 'M-Pesa STK push failed');
  }

  return {
    mode: 'push',
    reference: input.reference,
    providerRequestId: data.CheckoutRequestID,
    message: data.CustomerMessage || 'Enter your M-Pesa PIN on your phone to complete payment.',
  };
}

export async function checkMpesaStatus(
  provider: ProviderConfig,
  checkoutRequestId: string
): Promise<PaymentStatusResult> {
  const shortcode = getShortcode(provider);
  const passkey = getPasskey(provider);
  const ts = timestamp();
  const password = Buffer.from(`${shortcode}${passkey}${ts}`).toString('base64');

  const accessToken = await getAccessToken(provider);

  const response = await fetch(`${baseUrl(provider)}/mpesa/stkpushquery/v1/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: ts,
      CheckoutRequestID: checkoutRequestId,
    }),
  });

  const data = await response.json();

  // ResultCode 0 = success, 1032 = cancelled by user, other non-zero = failed/pending
  if (data.ResultCode === '0' || data.ResultCode === 0) {
    return { status: 'success', raw: data };
  }
  if (data.ResultCode === '1032' || data.ResultCode === 1032) {
    return { status: 'cancelled', raw: data };
  }
  if (data.errorCode === '500.001.1001') {
    // Transaction is still being processed by Safaricom
    return { status: 'pending', raw: data };
  }

  return { status: data.ResultCode !== undefined ? 'failed' : 'pending', raw: data };
}

export async function checkMpesaBalance(provider: ProviderConfig): Promise<number> {
  // Safaricom's Account Balance API is an async, callback-based API (not a simple GET),
  // so a live balance isn't available synchronously here. Surface 0 until a balance
  // result callback has been received and stored.
  console.warn('M-Pesa balance checks require the async Daraja Account Balance API with a result callback.');
  return provider.config?.last_known_balance || 0;
}
