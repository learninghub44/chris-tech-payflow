export type ProviderType = 'paystack' | 'payhero' | 'mpesa' | 'flutterwave' | 'interswitch';

/**
 * A payment_providers row as stored in Supabase. Secret fields are only ever
 * read on the server - never send `api_secret_key` / `webhook_secret` to the client.
 */
export interface ProviderConfig {
  id: string;
  name: string;
  slug: string;
  provider_type: ProviderType;
  api_public_key: string | null;
  api_secret_key: string | null;
  api_environment: 'test' | 'live';
  webhook_secret: string | null;
  merchant_id: string | null;
  is_active: boolean;
  is_default: boolean;
  currency: string;
  config: Record<string, any> | null;
}

/** Safe subset of a provider that can be sent to the browser/checkout page. */
export interface PublicProviderConfig {
  id: string;
  name: string;
  slug: string;
  provider_type: ProviderType;
  is_default: boolean;
  currency: string;
  supports_card: boolean;
  supports_mobile_money: boolean;
  api_public_key: string | null; // safe: this is a publishable key, not a secret
}

export interface InitializePaymentInput {
  provider: ProviderConfig;
  amount: number; // in the provider's base currency unit (e.g. KES, NGN) - not kobo/cents
  currency: string;
  email?: string;
  phone?: string;
  name?: string;
  reference: string;
  metadata?: Record<string, any>;
  callbackUrl: string;
}

export type InitializePaymentResult =
  | {
      /** Redirect/popup flow (e.g. Paystack) - the client opens this URL/handler. */
      mode: 'redirect';
      authorizationUrl: string;
      reference: string;
    }
  | {
      /** Server-initiated push flow (e.g. M-Pesa / Payhero STK push) - client polls for status. */
      mode: 'push';
      reference: string;
      providerRequestId: string | null;
      message: string;
    };

export interface PaymentStatusResult {
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  raw?: any;
}
