import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';
import { requireAdmin } from '@/lib/supabase/server';
import { checkProviderBalance } from '@/lib/payments';
import type { ProviderConfig } from '@/lib/payments/types';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();

    const { id: providerId } = await params;
    const supabase = await createServerClient();

    const { data: provider, error: providerError } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('id', providerId)
      .single();

    if (providerError || !provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    const balance = await checkProviderBalance(provider as unknown as ProviderConfig);

    const { error: updateError } = await supabase
      .from('payment_providers')
      .update({
        balance,
        last_balance_check: new Date().toISOString(),
      })
      .eq('id', providerId);

    if (updateError) {
      console.error('Failed to update provider balance:', updateError);
    }

    return NextResponse.json({
      balance,
      currency: provider.currency,
      last_checked: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Balance check error:', error);
    const message = error?.message || 'Failed to check balance';
    return NextResponse.json({ error: message }, { status: message.includes('Unauthorized') ? 401 : 500 });
  }
}
