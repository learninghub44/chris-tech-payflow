import { createServiceClient } from '@/lib/supabase/service';

export interface EmailSettings {
  resendApiKey: string;
  fromEmail: string;
  supportEmail: string;
  invoiceFooter: string;
  receiptFooter: string;
  notifyPaymentSuccess: boolean;
  notifyPaymentFailed: boolean;
  notifyWeeklySummary: boolean;
  notifyMonthlySummary: boolean;
}

const DEFAULTS: Omit<EmailSettings, 'resendApiKey'> = {
  fromEmail: 'noreply@christech.com',
  supportEmail: 'support@christech.com',
  invoiceFooter: 'Thank you for your business!',
  receiptFooter: 'Payment processed successfully',
  notifyPaymentSuccess: true,
  notifyPaymentFailed: true,
  notifyWeeklySummary: false,
  notifyMonthlySummary: true,
};

/**
 * Loads email/notification settings admins have saved in the `settings` table
 * (key = 'email'), falling back to environment variables and hardcoded
 * defaults for anything not yet configured in the dashboard.
 */
export async function getEmailSettings(): Promise<EmailSettings> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'email')
    .maybeSingle();

  const stored = (data?.value as Partial<EmailSettings>) || {};

  return {
    ...DEFAULTS,
    ...stored,
    resendApiKey: stored.resendApiKey || process.env.RESEND_API_KEY || '',
    fromEmail: stored.fromEmail || process.env.NEXT_PUBLIC_FROM_EMAIL || DEFAULTS.fromEmail,
    supportEmail: stored.supportEmail || process.env.NEXT_PUBLIC_SUPPORT_EMAIL || DEFAULTS.supportEmail,
  };
}
