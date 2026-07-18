'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Copy, Share2, MoreVertical, QrCode, Trash2, Power } from 'lucide-react';
import { formatCurrency, formatDate, generateReference } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function PaymentLinksPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  // Mock data - replace with real data from Supabase
  const paymentLinks = [
    {
      id: '1',
      title: 'Service Payment',
      description: 'Payment for consulting services',
      amount: 50000,
      currency: 'NGN',
      slug: 'service-payment',
      usage_count: 45,
      is_active: true,
      created_at: '2024-01-15',
      provider: 'Paystack',
    },
    {
      id: '2',
      title: 'Invoice #1001',
      description: 'Payment for invoice #1001',
      amount: 125000,
      currency: 'NGN',
      slug: 'invoice-1001',
      usage_count: 12,
      is_active: true,
      created_at: '2024-01-10',
      provider: 'Payhero',
    },
    {
      id: '3',
      title: 'Project Deposit',
      description: 'Initial deposit for web development project',
      amount: 250000,
      currency: 'NGN',
      slug: 'project-deposit',
      usage_count: 8,
      is_active: false,
      created_at: '2024-01-05',
      provider: 'Paystack',
    },
  ];

  const handleCopy = (slug: string) => {
    const url = `${window.location.origin}/pay/${slug}`;
    navigator.clipboard.writeText(url);
    toast({
      title: 'Link copied',
      description: 'Payment link copied to clipboard',
    });
  };

  const handleToggle = (id: string) => {
    toast({
      title: 'Link updated',
      description: 'Payment link status has been updated',
    });
  };

  const handleDelete = (id: string) => {
    toast({
      title: 'Link deleted',
      description: 'Payment link has been deleted',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payment Links</h1>
            <p className="text-muted-foreground">
              Create and manage payment links for your customers
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Link
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Payment Link</DialogTitle>
              </DialogHeader>
              <CreatePaymentLinkForm onClose={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paymentLinks.map((link) => (
            <Card key={link.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{link.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {link.description}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleCopy(link.slug)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Link
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <QrCode className="mr-2 h-4 w-4" />
                        View QR Code
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggle(link.id)}>
                        <Power className="mr-2 h-4 w-4" />
                        {link.is_active ? 'Disable' : 'Enable'}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(link.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">
                    {formatCurrency(link.amount)}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    link.is_active 
                      ? 'bg-success/10 text-success' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {link.is_active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>/{link.slug}</p>
                  <p>{link.usage_count} payments</p>
                  <p>Created {formatDate(link.created_at)}</p>
                  <p className="text-primary font-medium">{link.provider}</p>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleCopy(link.slug)}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Link
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

function CreatePaymentLinkForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: 'Link created',
      description: 'Payment link has been created successfully',
    });

    setLoading(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Payment Title *</Label>
          <Input id="title" placeholder="Service Payment" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input id="slug" placeholder="service-payment" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" placeholder="Payment for consulting services" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount *</Label>
          <Input id="amount" type="number" placeholder="50000" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select defaultValue="NGN">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
              <SelectItem value="KES">KES - Kenyan Shilling</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="provider">Payment Provider</Label>
          <Select defaultValue="paystack">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paystack">Paystack</SelectItem>
              <SelectItem value="payhero">Payhero</SelectItem>
              <SelectItem value="mpesa">M-Pesa</SelectItem>
              <SelectItem value="flutterwave">Flutterwave</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="customerName">Customer Name (Optional)</Label>
          <Input id="customerName" placeholder="John Doe" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="customerEmail">Customer Email (Optional)</Label>
          <Input id="customerEmail" type="email" placeholder="john@example.com" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="customerPhone">Customer Phone (Optional)</Label>
        <Input id="customerPhone" placeholder="+234 800 000 0000" />
      </div>

      <div className="flex items-center space-x-2">
        <input type="checkbox" id="allowCustomAmount" className="rounded" />
        <Label htmlFor="allowCustomAmount">Allow customer to enter amount</Label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="minAmount">Minimum Amount</Label>
          <Input id="minAmount" type="number" placeholder="1000" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxAmount">Maximum Amount</Label>
          <Input id="maxAmount" type="number" placeholder="1000000" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="successUrl">Success Redirect URL</Label>
          <Input id="successUrl" placeholder="https://example.com/success" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cancelUrl">Cancel Redirect URL</Label>
          <Input id="cancelUrl" placeholder="https://example.com/cancel" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Internal Notes</Label>
        <Input id="notes" placeholder="Notes for internal reference" />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Link'}
        </Button>
      </div>
    </form>
  );
}
