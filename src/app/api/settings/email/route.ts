import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, requireAdmin } from '@/lib/supabase/server';
import { logAuditEvent } from '@/lib/security/audit';

const SETTINGS_KEY = 'email';

export async function GET() {
  try {
    await requireAdmin();

    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .maybeSingle();

    if (error) throw error;

    const value = (data?.value as Record<string, unknown>) || {};

    // Never send the actual secret key back to the browser - only whether one is set.
    const { resendApiKey, ...rest } = value as { resendApiKey?: string; [k: string]: unknown };

    return NextResponse.json({
      settings: {
        ...rest,
        hasResendApiKey: !!resendApiKey,
      },
    });
  } catch (error: any) {
    const message = error?.message || 'Failed to load email settings';
    const status = message.includes('Unauthorized') ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();
    const {
      resendApiKey,
      fromEmail,
      supportEmail,
      invoiceFooter,
      receiptFooter,
      notifyPaymentSuccess,
      notifyPaymentFailed,
      notifyWeeklySummary,
      notifyMonthlySummary,
    } = body;

    const supabase = await createServerClient();

    // Load existing value so we don't wipe out a previously-saved secret
    // when the admin submits the form without re-entering it.
    const { data: existing } = await supabase
      .from('settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .maybeSingle();

    const existingValue = (existing?.value as Record<string, unknown>) || {};

    const newValue = {
      ...existingValue,
      resendApiKey: resendApiKey ? resendApiKey : existingValue.resendApiKey || '',
      fromEmail,
      supportEmail,
      invoiceFooter,
      receiptFooter,
      notifyPaymentSuccess,
      notifyPaymentFailed,
      notifyWeeklySummary,
      notifyMonthlySummary,
    };

    const { error } = await supabase.from('settings').upsert(
      {
        key: SETTINGS_KEY,
        value: newValue,
        description: 'Email/Resend configuration and notification preferences',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );

    if (error) throw error;

    await logAuditEvent('settings.email.update', 'settings', SETTINGS_KEY, null, {
      fromEmail,
      supportEmail,
      resendApiKeyChanged: !!resendApiKey,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const message = error?.message || 'Failed to save email settings';
    const status = message.includes('Unauthorized') ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
