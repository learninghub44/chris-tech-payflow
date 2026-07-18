import type { InitializePaymentInput, InitializePaymentResult, PaymentStatusResult, ProviderConfig } from './types';
import { initializePaystackPayment, checkPaystackStatus, checkPaystackBalance } from './paystack';
import { initializeMpesaPayment, checkMpesaStatus, checkMpesaBalance } from './mpesa';
import { initializePayheroPayment, checkPayheroStatus, checkPayheroBalance } from './payhero';

export * from './types';
export * from './providers';
export { normalizeKenyanPhone } from './mpesa';

export async function initializePayment(input: InitializePaymentInput): Promise<InitializePaymentResult> {
  switch (input.provider.provider_type) {
    case 'paystack':
      return initializePaystackPayment(input);
    case 'mpesa':
      return initializeMpesaPayment(input);
    case 'payhero':
      return initializePayheroPayment(input);
    default:
      throw new Error(`Unsupported payment provider type: ${input.provider.provider_type}`);
  }
}

/**
 * Checks live status with the provider using either a payment reference
 * (Paystack) or a provider-issued request id (M-Pesa CheckoutRequestID,
 * Payhero reference).
 */
export async function checkPaymentStatus(
  provider: ProviderConfig,
  reference: string,
  providerRequestId?: string | null
): Promise<PaymentStatusResult> {
  switch (provider.provider_type) {
    case 'paystack':
      return checkPaystackStatus(provider, reference);
    case 'mpesa':
      if (!providerRequestId) return { status: 'pending' };
      return checkMpesaStatus(provider, providerRequestId);
    case 'payhero':
      return checkPayheroStatus(provider, reference);
    default:
      throw new Error(`Unsupported payment provider type: ${provider.provider_type}`);
  }
}

export async function checkProviderBalance(provider: ProviderConfig): Promise<number> {
  switch (provider.provider_type) {
    case 'paystack':
      return checkPaystackBalance(provider);
    case 'mpesa':
      return checkMpesaBalance(provider);
    case 'payhero':
      return checkPayheroBalance(provider);
    default:
      return 0;
  }
}
