'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { Building2, CreditCard, Mail, Globe, FileText, Wallet, Loader2 } from 'lucide-react';
import { getErrorMessage } from '@/lib/utils';

interface ProviderRow {
  id: string;
  slug: string;
  name: string;
  provider_type: string;
  api_public_key: string | null;
  api_secret_key: string | null;
  api_environment: string;
  merchant_id: string | null;
  currency: string;
  is_active: boolean;
  is_default: boolean;
  config: Record<string, unknown>;
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Existing provider rows keyed by slug, loaded from the API
  const [providersLoading, setProvidersLoading] = useState(true);
  const [providersBySlug, setProvidersBySlug] = useState<Record<string, ProviderRow>>({});

  // Paystack (Payment tab)
  const [paystackPublicKey, setPaystackPublicKey] = useState('');
  const [paystackSecretKey, setPaystackSecretKey] = useState('');
  const [paystackSaving, setPaystackSaving] = useState(false);

  // Payhero + M-Pesa (Providers tab)
  const [payheroPublicKey, setPayheroPublicKey] = useState('');
  const [payheroSecretKey, setPayheroSecretKey] = useState('');
  const [payheroChannelId, setPayheroChannelId] = useState('');
  const [mpesaConsumerKey, setMpesaConsumerKey] = useState('');
  const [mpesaConsumerSecret, setMpesaConsumerSecret] = useState('');
  const [mpesaShortcode, setMpesaShortcode] = useState('');
  const [mpesaPasskey, setMpesaPasskey] = useState('');
  const [providersSaving, setProvidersSaving] = useState(false);

  // Email / Resend (Email tab)
  const [emailLoading, setEmailLoading] = useState(true);
  const [emailSaving, setEmailSaving] = useState(false);
  const [resendApiKey, setResendApiKey] = useState('');
  const [hasResendApiKey, setHasResendApiKey] = useState(false);
  const [fromEmail, setFromEmail] = useState('noreply@christech.com');
  const [supportEmail, setSupportEmail] = useState('support@christech.com');
  const [invoiceFooter, setInvoiceFooter] = useState('Thank you for your business!');
  const [receiptFooter, setReceiptFooter] = useState('Payment processed successfully');
  const [notifyPaymentSuccess, setNotifyPaymentSuccess] = useState(true);
  const [notifyPaymentFailed, setNotifyPaymentFailed] = useState(true);
  const [notifyWeeklySummary, setNotifyWeeklySummary] = useState(false);
  const [notifyMonthlySummary, setNotifyMonthlySummary] = useState(true);

  useEffect(() => {
    const loadProviders = async () => {
      setProvidersLoading(true);
      try {
        const res = await fetch('/api/providers');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load providers');

        const bySlug: Record<string, ProviderRow> = {};
        for (const p of data.providers || []) {
          bySlug[p.slug] = p;
        }
        setProvidersBySlug(bySlug);

        if (bySlug.paystack) {
          setPaystackPublicKey(bySlug.paystack.api_public_key || '');
          setPaystackSecretKey(bySlug.paystack.api_secret_key || '');
        }
        if (bySlug.payhero) {
          setPayheroPublicKey(bySlug.payhero.api_public_key || '');
          setPayheroSecretKey(bySlug.payhero.api_secret_key || '');
          setPayheroChannelId(bySlug.payhero.merchant_id || '');
        }
        if (bySlug.mpesa) {
          setMpesaConsumerKey(bySlug.mpesa.api_public_key || '');
          setMpesaConsumerSecret(bySlug.mpesa.api_secret_key || '');
          setMpesaShortcode(bySlug.mpesa.merchant_id || '');
          setMpesaPasskey(typeof bySlug.mpesa.config?.passkey === 'string' ? bySlug.mpesa.config.passkey : '');
        }
      } catch (err) {
        toast({
          title: 'Failed to load provider settings',
          description: getErrorMessage(err),
          variant: 'destructive',
        });
      } finally {
        setProvidersLoading(false);
      }
    };
    loadProviders();

    const loadEmailSettings = async () => {
      setEmailLoading(true);
      try {
        const res = await fetch('/api/settings/email');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load email settings');

        const s = data.settings || {};
        setHasResendApiKey(!!s.hasResendApiKey);
        setFromEmail(s.fromEmail || 'noreply@christech.com');
        setSupportEmail(s.supportEmail || 'support@christech.com');
        setInvoiceFooter(s.invoiceFooter || 'Thank you for your business!');
        setReceiptFooter(s.receiptFooter || 'Payment processed successfully');
        setNotifyPaymentSuccess(s.notifyPaymentSuccess ?? true);
        setNotifyPaymentFailed(s.notifyPaymentFailed ?? true);
        setNotifyWeeklySummary(s.notifyWeeklySummary ?? false);
        setNotifyMonthlySummary(s.notifyMonthlySummary ?? true);
      } catch (err) {
        toast({
          title: 'Failed to load email settings',
          description: getErrorMessage(err),
          variant: 'destructive',
        });
      } finally {
        setEmailLoading(false);
      }
    };
    loadEmailSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Create-or-update a provider row by slug
  const upsertProvider = async (
    slug: string,
    name: string,
    provider_type: string,
    fields: Partial<ProviderRow>
  ) => {
    const existing = providersBySlug[slug];
    if (existing) {
      const res = await fetch(`/api/providers/${existing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to update ${name}`);
      return data.provider as ProviderRow;
    } else {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug, provider_type, ...fields }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to create ${name}`);
      return data.provider as ProviderRow;
    }
  };

  const handleSavePaystack = async () => {
    setPaystackSaving(true);
    try {
      const provider = await upsertProvider('paystack', 'Paystack', 'paystack', {
        api_public_key: paystackPublicKey,
        api_secret_key: paystackSecretKey,
      });
      setProvidersBySlug(prev => ({ ...prev, paystack: provider }));
      toast({ title: 'Paystack settings saved' });
    } catch (err) {
      toast({ title: 'Save failed', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setPaystackSaving(false);
    }
  };

  const handleSaveProviders = async () => {
    setProvidersSaving(true);
    try {
      const [payhero, mpesa] = await Promise.all([
        upsertProvider('payhero', 'Payhero', 'payhero', {
          api_public_key: payheroPublicKey,
          api_secret_key: payheroSecretKey,
          merchant_id: payheroChannelId,
        }),
        upsertProvider('mpesa', 'M-Pesa', 'mpesa', {
          api_public_key: mpesaConsumerKey,
          api_secret_key: mpesaConsumerSecret,
          merchant_id: mpesaShortcode,
          config: { ...(providersBySlug.mpesa?.config || {}), passkey: mpesaPasskey },
        }),
      ]);
      setProvidersBySlug(prev => ({ ...prev, payhero, mpesa }));
      toast({ title: 'Provider settings saved' });
    } catch (err) {
      toast({ title: 'Save failed', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setProvidersSaving(false);
    }
  };

  const handleSaveEmail = async () => {
    setEmailSaving(true);
    try {
      const res = await fetch('/api/settings/email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resendApiKey: resendApiKey || undefined, // only send if the admin typed a new one
          fromEmail,
          supportEmail,
          invoiceFooter,
          receiptFooter,
          notifyPaymentSuccess,
          notifyPaymentFailed,
          notifyWeeklySummary,
          notifyMonthlySummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save email settings');

      if (resendApiKey) {
        setHasResendApiKey(true);
        setResendApiKey('');
      }
      toast({ title: 'Email settings saved' });
    } catch (err) {
      toast({ title: 'Save failed', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setEmailSaving(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: 'Settings saved',
      description: 'Your settings have been updated successfully',
    });
    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account and application settings
          </p>
        </div>

        <Tabs defaultValue="company" className="space-y-4">
          <TabsList>
            <TabsTrigger value="company">
              <Building2 className="mr-2 h-4 w-4" />
              Company
            </TabsTrigger>
            <TabsTrigger value="payment">
              <CreditCard className="mr-2 h-4 w-4" />
              Payment
            </TabsTrigger>
            <TabsTrigger value="providers">
              <Wallet className="mr-2 h-4 w-4" />
              Providers
            </TabsTrigger>
            <TabsTrigger value="email">
              <Mail className="mr-2 h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="system">
              <Globe className="mr-2 h-4 w-4" />
              System
            </TabsTrigger>
            <TabsTrigger value="documents">
              <FileText className="mr-2 h-4 w-4" />
              Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input id="companyName" defaultValue="CHRIS TECH" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandName">Brand Name *</Label>
                    <Input id="brandName" defaultValue="CHRIS TECH PayFlow" />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" defaultValue="info@christech.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input id="phone" type="tel" defaultValue="+234 800 000 0000" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" type="url" defaultValue="https://christech.com" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" defaultValue="123 Business Street, Lagos, Nigeria" />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="taxNumber">Tax Number</Label>
                    <Input id="taxNumber" placeholder="Enter tax number" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Default Currency *</Label>
                    <Input id="currency" defaultValue="NGN" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone *</Label>
                  <Input id="timezone" defaultValue="Africa/Lagos" />
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment">
            <Card>
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {providersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="paystackPublicKey">Paystack Public Key *</Label>
                      <Input
                        id="paystackPublicKey"
                        type="password"
                        placeholder="pk_test_xxxxx"
                        value={paystackPublicKey}
                        onChange={(e) => setPaystackPublicKey(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="paystackSecretKey">Paystack Secret Key *</Label>
                      <Input
                        id="paystackSecretKey"
                        type="password"
                        placeholder="sk_test_xxxxx"
                        value={paystackSecretKey}
                        onChange={(e) => setPaystackSecretKey(e.target.value)}
                      />
                    </div>

                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        These keys are used to process payments through Paystack.
                        Keep your secret key secure and never share it.
                      </p>
                    </div>

                    <Button onClick={handleSavePaystack} disabled={paystackSaving}>
                      {paystackSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {paystackSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="providers">
            <Card>
              <CardHeader>
                <CardTitle>Payment Provider Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {providersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="payheroPublicKey">Payhero Username / API Key *</Label>
                      <Input
                        id="payheroPublicKey"
                        type="password"
                        placeholder="Payhero basic auth username"
                        value={payheroPublicKey}
                        onChange={(e) => setPayheroPublicKey(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payheroSecretKey">Payhero Password / Secret *</Label>
                      <Input
                        id="payheroSecretKey"
                        type="password"
                        placeholder="Payhero basic auth password"
                        value={payheroSecretKey}
                        onChange={(e) => setPayheroSecretKey(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payheroChannelId">Payhero Payment Channel ID *</Label>
                      <Input
                        id="payheroChannelId"
                        placeholder="e.g. 1234"
                        value={payheroChannelId}
                        onChange={(e) => setPayheroChannelId(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mpesaApiKey">M-Pesa Consumer Key *</Label>
                      <Input
                        id="mpesaApiKey"
                        type="password"
                        placeholder="Daraja consumer key"
                        value={mpesaConsumerKey}
                        onChange={(e) => setMpesaConsumerKey(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mpesaSecret">M-Pesa Consumer Secret *</Label>
                      <Input
                        id="mpesaSecret"
                        type="password"
                        placeholder="Daraja consumer secret"
                        value={mpesaConsumerSecret}
                        onChange={(e) => setMpesaConsumerSecret(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mpesaShortcode">M-Pesa Shortcode *</Label>
                      <Input
                        id="mpesaShortcode"
                        placeholder="174379"
                        value={mpesaShortcode}
                        onChange={(e) => setMpesaShortcode(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mpesaPasskey">M-Pesa Passkey *</Label>
                      <Input
                        id="mpesaPasskey"
                        type="password"
                        placeholder="Daraja Lipa Na M-Pesa passkey"
                        value={mpesaPasskey}
                        onChange={(e) => setMpesaPasskey(e.target.value)}
                      />
                    </div>

                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Configure your payment provider credentials here. These keys are used to process payments through different providers. Keep your secret keys secure and never share them.
                      </p>
                    </div>

                    <Button onClick={handleSaveProviders} disabled={providersSaving}>
                      {providersSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {providersSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email">
            <Card>
              <CardHeader>
                <CardTitle>Email Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="resendApiKey">Resend API Key {hasResendApiKey ? '' : '*'}</Label>
                  <Input
                    id="resendApiKey"
                    type="password"
                    placeholder={hasResendApiKey ? 'Key saved — enter a new key to replace it' : 're_xxxxx'}
                    value={resendApiKey}
                    onChange={e => setResendApiKey(e.target.value)}
                    disabled={emailLoading}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fromEmail">From Email *</Label>
                    <Input
                      id="fromEmail"
                      type="email"
                      value={fromEmail}
                      onChange={e => setFromEmail(e.target.value)}
                      disabled={emailLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supportEmail">Support Email *</Label>
                    <Input
                      id="supportEmail"
                      type="email"
                      value={supportEmail}
                      onChange={e => setSupportEmail(e.target.value)}
                      disabled={emailLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoiceFooter">Invoice Footer</Label>
                  <Input
                    id="invoiceFooter"
                    value={invoiceFooter}
                    onChange={e => setInvoiceFooter(e.target.value)}
                    disabled={emailLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receiptFooter">Receipt Footer</Label>
                  <Input
                    id="receiptFooter"
                    value={receiptFooter}
                    onChange={e => setReceiptFooter(e.target.value)}
                    disabled={emailLoading}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Notification Preferences</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="notifyPaymentSuccess"
                        checked={notifyPaymentSuccess}
                        onChange={e => setNotifyPaymentSuccess(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="notifyPaymentSuccess">Send payment success emails</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="notifyPaymentFailed"
                        checked={notifyPaymentFailed}
                        onChange={e => setNotifyPaymentFailed(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="notifyPaymentFailed">Send payment failed emails</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="notifyWeeklySummary"
                        checked={notifyWeeklySummary}
                        onChange={e => setNotifyWeeklySummary(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="notifyWeeklySummary">Send weekly revenue summary</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="notifyMonthlySummary"
                        checked={notifyMonthlySummary}
                        onChange={e => setNotifyMonthlySummary(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="notifyMonthlySummary">Send monthly revenue summary</Label>
                    </div>
                  </div>

                  <Button onClick={handleSaveEmail} disabled={emailSaving || emailLoading}>
                    {emailSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Email Settings'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="supabaseUrl">Supabase URL *</Label>
                    <Input id="supabaseUrl" type="url" placeholder="https://xxxxx.supabase.co" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supabaseAnonKey">Supabase Anon Key *</Label>
                    <Input id="supabaseAnonKey" type="password" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supabaseServiceKey">Supabase Service Role Key *</Label>
                  <Input id="supabaseServiceKey" type="password" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." />
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    These are your Supabase credentials. The service role key has full access to your database - keep it secure.
                  </p>
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Document Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="invoicePrefix">Invoice Number Prefix</Label>
                  <Input id="invoicePrefix" defaultValue="INV-" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receiptPrefix">Receipt Number Prefix</Label>
                  <Input id="receiptPrefix" defaultValue="RCT-" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoiceStartingNumber">Starting Invoice Number</Label>
                  <Input id="invoiceStartingNumber" type="number" defaultValue="1" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receiptStartingNumber">Starting Receipt Number</Label>
                  <Input id="receiptStartingNumber" type="number" defaultValue="1" />
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
