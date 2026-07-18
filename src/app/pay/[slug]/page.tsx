'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Shield, Lock, CreditCard, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [paymentLink, setPaymentLink] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    amount: '',
  });

  useEffect(() => {
    // Fetch payment link data by slug
    // This would normally be a server action or API call
    const mockData = {
      title: 'Service Payment',
      description: 'Payment for consulting services',
      amount: 50000,
      currency: 'NGN',
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      allow_custom_amount: false,
    };
    setPaymentLink(mockData);
    setFormData(prev => ({
      ...prev,
      amount: mockData.amount.toString(),
    }));
  }, [params.slug]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Initialize Paystack payment
      // This would normally call your Paystack integration
      const paystackHandler = (window as any).PaystackPop;
      
      if (!paystackHandler) {
        throw new Error('Payment gateway not available');
      }

      const amountInKobo = parseInt(formData.amount) * 100;
      const reference = `CHRIS-${Date.now()}`;

      const handler = paystackHandler.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
        email: formData.email,
        amount: amountInKobo,
        currency: paymentLink?.currency || 'NGN',
        ref: reference,
        onClose: () => {
          setLoading(false);
          toast({
            title: 'Payment cancelled',
            description: 'You have cancelled the payment',
            variant: 'destructive',
          });
        },
        callback: async (response: any) => {
          // Verify payment on your server
          await verifyPayment(response.reference);
        },
      });

      handler.openIframe();
    } catch (error: any) {
      toast({
        title: 'Payment error',
        description: error.message || 'Failed to initialize payment',
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const verifyPayment = async (reference: string) => {
    try {
      // Call your verification endpoint
      const response = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Payment successful',
          description: 'Your payment has been processed successfully',
        });
        router.push(`/pay/success?reference=${reference}`);
      } else {
        throw new Error('Payment verification failed');
      }
    } catch (error: any) {
      toast({
        title: 'Verification failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!paymentLink) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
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
              {formatCurrency(parseInt(formData.amount) || 0)}
            </p>
          </div>

          <form onSubmit={handlePay} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+234 800 000 0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                disabled={loading}
              />
            </div>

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
                  disabled={loading}
                  min={paymentLink.minimum_amount}
                  max={paymentLink.maximum_amount}
                />
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay Now
                </>
              )}
            </Button>
          </form>

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>Secured by Paystack</span>
            <Lock className="h-4 w-4" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
