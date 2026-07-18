import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/client';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const supabase = await createServerClient();

    const { data: link, error } = await supabase
      .from('payment_links')
      .select(
        'id, title, description, amount, currency, allow_custom_amount, minimum_amount, maximum_amount, unlimited_usage, max_usage, usage_count, expiration_date, is_active, provider_id, slug'
      )
      .eq('slug', slug)
      .single();

    if (error || !link) {
      return NextResponse.json({ error: 'Payment link not found' }, { status: 404 });
    }

    if (!link.is_active) {
      return NextResponse.json({ error: 'This payment link is no longer active' }, { status: 410 });
    }

    if (link.expiration_date && new Date(link.expiration_date) < new Date()) {
      return NextResponse.json({ error: 'This payment link has expired' }, { status: 410 });
    }

    if (!link.unlimited_usage && link.max_usage !== null && link.usage_count >= link.max_usage) {
      return NextResponse.json({ error: 'This payment link has reached its usage limit' }, { status: 410 });
    }

    return NextResponse.json({ paymentLink: link });
  } catch (error: any) {
    console.error('Payment link lookup error:', error);
    return NextResponse.json({ error: 'Failed to load payment link' }, { status: 500 });
  }
}
