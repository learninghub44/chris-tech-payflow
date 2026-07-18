'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Script from 'next/script';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Shield, Lock, CreditCard, Loader2, Smartphone } from 'lucide-react';
import { formatCurrency, getErrorMessage } from '@/lib/utils';

interface PaymentLink {
  id: string;
  title: string;
  description: string | null;
  amount: number;
  currency: string;
  allow_custom_amount: boolean;
  minimum_amount: number | null;
  maximum_amount: number | null;
  provider_id: string | null;
}

interface PublicProvider {
  id: string;
  name: string;
  slug: string;
  provider_type: string;
  is_default: boolean;
  currency: string;
  supports_card: boolean;
  supports_mobile_money: boolean;
  api_public_key: string | null;
}

interface PaystackSetupOptions {
  key: string;
  email: string;
  amount: number;
  currency: string;
  ref: string;
  onClose: () => void;
  callback: (response: { reference: string }) => void;
}

interface PaystackPopGlobal {
  setup: (options: PaystackSetupOptions) => { openIframe: () => void };
}

const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [loadingLink, setLoadingLink] = useState(true);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [paymentLink, setPaymentLink] = useState<PaymentLink | null>(null);
  const [providers, setProviders] = useState<PublicProvider[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [polling, setPolling] = useState(false);
  const [paystackReady, setPaystackReady] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    amount: '',
  });

  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollDeadline = useRef<number>(0);

  const selectedProvider = providers.find(p => p.id === selectedProviderId) || null;
  const isPushProvider = selectedProvider?.provider_type === 'mpesa' || selectedProvider?.provider_type === 'payhero';
  const isCardProvider = selectedProvider?.provider_type === 'paystack';

  useEffect(() => {
    const slug = params.slug as string;
    if (!slug) return;

    const load = async () => {
      setLoadingLink(true);
      setLinkError(null);
      try {
        const [linkRes, providersRes] = await Promise.all([
          fetch(`/api/payment-links/${slug}`),
          fetch('/api/providers/public'),
        ]);

        const linkData = await linkRes.json();
        if (!linkRes.ok) throw new Error(linkData.error || 'Payment link not found');

        const providersData = await providersRes.json();
        if (!providersRes.ok) throw new Error(providersData.error || 'Failed to load payment methods');

        setPaymentLink(linkData.paymentLink);
        setFormData(prev => ({ ...prev, amount: String(linkData.paymentLink.amount) }));

        const activeProviders: PublicProvider[] = providersData.providers || [];
        setProviders(activeProviders);

        // Preselect: the link's own provider if set, else the default, else the first
        const preferred =
          activeProviders.find(p => p.id === linkData.paymentLink.provider_id) ||
          activeProviders.find(p => p.is_default) ||
          activeProviders[0];
        if (preferred) setSelectedProviderId(preferred.id);
      } catch (err) {
        setLinkError(getErrorMessage(err) || 'Failed to load payment page');
      } finally {
        setLoadingLink(false);
      }
    };

    load();
  }, [params.slug]);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
    setPolling(false);
  }, []);

  const pollStatus = useCallback((reference: string) => {
    setPolling(true);
    pollDeadline.current = Date.now() + POLL_TIMEOUT_MS;

    pollTimer.current = setInterval(async () => {
      if (Date.now() > pollDeadline.current) {
        stopPolling();
        setSubmitting(false);
        toast({
          title: 'Still waiting for confirmation',
          description: 'We have not received confirmation yet. If you completed the payment, it may take a few more minutes to reflect.',
        });
        return;
      }

      try {
        const res = await fetch(`/api/payments/status?reference=${encodeURIComponent(reference)}`);
        const data = await res.json();

        if (data.status === 'success') {
          stopPolling();
          toast({
            title: 'Payment successful',
            description: 'Your payment has been confirmed.',
          });
          router.push(`/pay/success?reference=${reference}`);
        } else if (data.status === 'failed' || data.status === 'cancelled') {
          stopPolling();
          setSubmitting(false);
          toast({
            title: data.status === 'cancelled' ? 'Payment cancelled' : 'Payment failed',
            description: data.status === 'cancelled'
              ? 'The payment request was cancelled.'
              : 'The payment could not be completed. Please try again.',
            variant: 'destructive',
          });
        }
        // status === 'pending' -> keep polling
      } catch {
        // transient network error while polling - keep trying until timeout
      }
    }, POLL_INTERVAL_MS);
  }, [router, stopPolling, toast]);

  const verifyPaystackPayment = async (reference: string) => {
    try {
      const response = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: 'Payment successful',
          description: 'Your payment has been processed successfully',
        });
        router.push(`/pay/success?reference=${reference}`);
      } else {
        throw new Error(data.error || 'Payment verification failed');
      }
    } catch (error) {
      toast({
        title: 'Verification failed',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentLink || !selectedProvider) return;

    setSubmitting(true);

    try {
      const initRes = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(formData.amount),
          email: formData.email || undefined,
          phone: formData.phone || undefined,
          name: formData.name || undefined,
          providerId: selectedProvider.id,
          paymentLinkId: paymentLink.id,
          metadata: { description: paymentLink.title },
        }),
      });

      const initData = await initRes.json();
      if (!initRes.ok || !initData.success) {
        throw new Error(initData.error || 'Failed to start payment');
      }

      if (initData.mode === 'redirect') {
        // Paystack popup flow
        const paystackHandler = (window as unknown as { PaystackPop?: PaystackPopGlobal }).PaystackPop;
        if (!paystackHandler) {
          throw new Error('Payment gateway is still loading, please try again in a moment');
        }

        const amountInSubunit = Math.round(Number(formData.amount) * 100);

        const handler = paystackHandler.setup({
          key: initData.public_key || selectedProvider.api_public_key || '',
          email: formData.email,
          amount: amountInSubunit,
          currency: selectedProvider.currency,
          ref: initData.reference,
          onClose: () => {
            setSubmitting(false);
            toast({
              title: 'Payment cancelled',
              description: 'You have cancelled the payment',
              variant: 'destructive',
            });
          },
          callback: () => {
            verifyPaystackPayment(initData.reference);
          },
        });

        handler.openIframe();
      } else {
        // Push flow (M-Pesa / Payhero) - poll for completion
        toast({
          title: 'Check your phone',
          description: initData.message || 'Enter your M-Pesa PIN to complete the payment.',
        });
        pollStatus(initData.reference);
      }
    } catch (error) {
      toast({
        title: 'Payment error',
        description: getErrorMessage(error) || 'Failed to initialize payment',
        variant: 'destructive',
      });
      setSubmitting(false);
    }
  };

  if (loadingLink) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (linkError || !paymentLink) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-2">
            <p className="text-lg font-semibold">Unable to load payment page</p>
            <p className="text-muted-foreground">{linkError || 'This payment link may be invalid or expired.'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <Script
        src="https://js.paystack.co/v1/inline.js"
        strategy="afterInteractive"
        onLoad={() => setPaystackReady(true)}
      />
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary">
            <span className="text-3xl font-bold text-primary-foreground">CT</span>
          </div>
          <div>
            <CardTitle className="text-2xl">CHRIS TECH</CardTitle>
            <p className="text-muted-foreground">PayFlow</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl font-semibold">{paymentLink.title}</h2>
            {paymentLink.description && (
              <p className="text-muted-foreground">{paymentLink.description}</p>
            )}
          </div>

          <div className="bg-muted rounded-lg p-6 text-center space-y-2">
            <p className="text-sm text-muted-foreground">Amount to Pay</p>
            <p className="text-3xl font-bold">
              {formatCurrency(Number(formData.amount) || 0)}
            </p>
          </div>

          {polling ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Smartphone className="h-10 w-10 text-primary animate-pulse" />
              <p className="font-medium">Check your phone</p>
              <p className="text-sm text-muted-foreground">
                Enter your M-Pesa PIN to complete this payment. This page will update automatically.
              </p>
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-4">
              {providers.length > 1 && (
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {providers.map((provider) => (
                      <button
                        type="button"
                        key={provider.id}
                        onClick={() => setSelectedProviderId(provider.id)}
                        disabled={submitting}
                        className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors ${
                          selectedProviderId === provider.id
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:bg-muted'
                        }`}
                      >
                        {provider.provider_type === 'paystack' ? (
                          <CreditCard className="h-4 w-4" />
                        ) : (
                          <Smartphone className="h-4 w-4" />
                        )}
                        {provider.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={submitting}
                />
              </div>

              {isCardProvider && (
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
              )}

              {isPushProvider && (
                <div className="space-y-2">
                  <Label htmlFor="phone">M-Pesa Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="07XX XXX XXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
              )}

              {!isCardProvider && !isPushProvider && (
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="07XX XXX XXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={submitting}
                  />
                </div>
              )}

              {paymentLink.allow_custom_amount && (
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    disabled={submitting}
                    min={paymentLink.minimum_amount ?? undefined}
                    max={paymentLink.maximum_amount ?? undefined}
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={submitting || !selectedProvider || (isCardProvider && !paystackReady)}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : isPushProvider ? (
                  <>
                    <Smartphone className="mr-2 h-4 w-4" />
                    Pay with {selectedProvider?.name || 'M-Pesa'}
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay Now
                  </>
                )}
              </Button>
            </form>
          )}

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>Secured by {selectedProvider?.name || 'CHRIS TECH PayFlow'}</span>
            <Lock className="h-4 w-4" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
