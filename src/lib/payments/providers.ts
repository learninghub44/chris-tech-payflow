import { createServerClient } from '@/lib/supabase/client';
import type { ProviderConfig, PublicProviderConfig } from './types';

/** Fetch a single provider by id (server-only - includes secrets). */
export async function getProviderById(id: string): Promise<ProviderConfig | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase.from('payment_providers').select('*').eq('id', id).single();
  if (error || !data) return null;
  return data as unknown as ProviderConfig;
}

/** Fetch a single active provider by slug or provider_type (server-only - includes secrets). */
export async function getProviderBySlug(slug: string): Promise<ProviderConfig | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from('payment_providers')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  if (error || !data) return null;
  return data as unknown as ProviderConfig;
}

/** Fetch the default active provider, falling back to the first active provider. */
export async function getDefaultProvider(): Promise<ProviderConfig | null> {
  const supabase = await createServerClient();
  const { data: defaultProvider } = await supabase
    .from('payment_providers')
    .select('*')
    .eq('is_active', true)
    .eq('is_default', true)
    .maybeSingle();

  if (defaultProvider) return defaultProvider as unknown as ProviderConfig;

  const { data: anyActive } = await supabase
    .from('payment_providers')
    .select('*')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  return (anyActive as unknown as ProviderConfig) || null;
}

/** Fetch all active providers with secrets stripped, safe to send to the browser. */
export async function getPublicActiveProviders(): Promise<PublicProviderConfig[]> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from('payment_providers')
    .select('*')
    .eq('is_active', true)
    .order('is_default', { ascending: false });

  if (error || !data) return [];

  return data.map((p: any) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    provider_type: p.provider_type,
    is_default: p.is_default,
    currency: p.currency,
    supports_card: !!p.config?.supports_card,
    supports_mobile_money: !!(p.config?.supports_mobile_money || p.provider_type === 'mpesa' || p.provider_type === 'payhero'),
    api_public_key: p.provider_type === 'paystack' ? p.api_public_key : null,
  }));
}
