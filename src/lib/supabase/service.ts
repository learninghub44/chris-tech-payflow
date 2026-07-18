import { createClient } from '@supabase/supabase-js';

/**
 * Service-role Supabase client for trusted, server-only code paths where
 * there is no logged-in admin session to carry RLS through - the public
 * checkout flow (anonymous customers) and payment gateway webhooks
 * (Paystack/M-Pesa/PayHero calling back server-to-server).
 *
 * All payment_providers/payments/transactions/receipts/customers/settings
 * RLS policies only grant access to authenticated admins, so those flows
 * would otherwise silently fail to read provider keys or write payment
 * records. This client bypasses RLS entirely via the service role key -
 * NEVER import it into client components or return its results directly
 * to the browser without stripping secrets first.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Supabase service role is not configured (set SUPABASE_SERVICE_ROLE_KEY)');
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
