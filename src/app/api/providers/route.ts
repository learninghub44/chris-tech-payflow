import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { requireAdmin } from '@/lib/supabase/server';
import { logAuditEvent } from '@/lib/security/audit';

export async function GET() {
  try {
    await requireAdmin();

    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from('payment_providers')
      .select('*')
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ providers: data });
  } catch (error: any) {
    const message = error?.message || 'Failed to load providers';
    const status = message.includes('Unauthorized') ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const {
      name,
      slug,
      provider_type,
      api_public_key,
      api_secret_key,
      api_environment,
      webhook_secret,
      merchant_id,
      currency,
      is_active,
      is_default,
      config,
    } = body;

    if (!name || !slug || !provider_type) {
      return NextResponse.json({ error: 'name, slug and provider_type are required' }, { status: 400 });
    }

    const supabase = await createServerClient();

    if (is_default) {
      await supabase.from('payment_providers').update({ is_default: false }).eq('is_default', true);
    }

    const { data, error } = await supabase
      .from('payment_providers')
      .insert({
        name,
        slug,
        provider_type,
        api_public_key: api_public_key || null,
        api_secret_key: api_secret_key || null,
        api_environment: api_environment || 'test',
        webhook_secret: webhook_secret || null,
        merchant_id: merchant_id || null,
        currency: currency || 'KES',
        is_active: is_active ?? true,
        is_default: is_default ?? false,
        config: config || {},
      })
      .select()
      .single();

    if (error) throw error;

    await logAuditEvent('provider.create', 'payment_providers', data.id, null, {
      name,
      slug,
      provider_type,
    });

    return NextResponse.json({ provider: data }, { status: 201 });
  } catch (error: any) {
    const message = error?.message || 'Failed to create provider';
    const status = message.includes('Unauthorized') ? 401 : message.includes('duplicate') ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
