import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { requireAdmin } from '@/lib/supabase/server';
import { logAuditEvent } from '@/lib/security/audit';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    return NextResponse.json({ provider: data });
  } catch (error: any) {
    const message = error?.message || 'Failed to load provider';
    return NextResponse.json({ error: message }, { status: message.includes('Unauthorized') ? 401 : 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const body = await request.json();
    const supabase = await createServerClient();

    const { data: existing } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('id', id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    const allowedFields = [
      'name',
      'api_public_key',
      'api_secret_key',
      'api_environment',
      'webhook_secret',
      'merchant_id',
      'currency',
      'is_active',
      'is_default',
      'config',
      'logo_url',
    ] as const;

    const update: Record<string, any> = {};
    for (const field of allowedFields) {
      if (field in body) update[field] = body[field];
    }

    if (update.is_default === true) {
      await supabase.from('payment_providers').update({ is_default: false }).eq('is_default', true);
    }

    const { data, error } = await supabase
      .from('payment_providers')
      .update(update)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAuditEvent('provider.update', 'payment_providers', id, existing, update);

    return NextResponse.json({ provider: data });
  } catch (error: any) {
    const message = error?.message || 'Failed to update provider';
    return NextResponse.json({ error: message }, { status: message.includes('Unauthorized') ? 401 : 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const supabase = await createServerClient();
    const { data: existing } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('id', id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    const { error } = await supabase.from('payment_providers').delete().eq('id', id);
    if (error) throw error;

    await logAuditEvent('provider.delete', 'payment_providers', id, existing, null);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const message = error?.message || 'Failed to delete provider';
    return NextResponse.json({ error: message }, { status: message.includes('Unauthorized') ? 401 : 500 });
  }
}
