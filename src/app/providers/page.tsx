'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, RefreshCw, Wallet, CreditCard, CheckCircle2, XCircle, MoreVertical, Loader2, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatCurrency, getErrorMessage } from '@/lib/utils';

interface Provider {
  id: string;
  name: string;
  slug: string;
  provider_type: string;
  logo_url: string | null;
  api_public_key: string | null;
  api_secret_key: string | null;
  api_environment: string;
  webhook_secret: string | null;
  merchant_id: string | null;
  is_active: boolean;
  is_default: boolean;
  balance: number;
  currency: string;
  last_balance_check: string | null;
  config: Record<string, unknown>;
}

const PROVIDER_TYPES = [
  { value: 'paystack', label: 'Paystack' },
  { value: 'payhero', label: 'Payhero' },
  { value: 'mpesa', label: 'M-Pesa (Daraja)' },
];

export default function ProvidersPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    provider_type: 'paystack',
    api_public_key: '',
    api_secret_key: '',
    api_environment: 'test',
    merchant_id: '',
    currency: 'KES',
  });

  const loadProviders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/providers');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load providers');
      setProviders(data.providers || []);
    } catch (err) {
      toast({
        title: 'Failed to load providers',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadProviders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProviders = providers.filter(provider =>
    provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    provider.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefreshBalance = async (providerId: string) => {
    setRefreshingId(providerId);
    try {
      const res = await fetch(`/api/providers/${providerId}/balance`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to check balance');
      setProviders(prev => prev.map(p => p.id === providerId ? { ...p, balance: data.balance, last_balance_check: data.last_checked } : p));
      toast({
        title: 'Balance updated',
        description: 'Provider balance has been refreshed successfully',
      });
    } catch (err) {
      toast({
        title: 'Balance check failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setRefreshingId(null);
    }
  };

  const handleSetDefault = async (providerId: string) => {
    setActioningId(providerId);
    try {
      const res = await fetch(`/api/providers/${providerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_default: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update provider');
      setProviders(prev => prev.map(p => ({ ...p, is_default: p.id === providerId })));
      toast({
        title: 'Default provider updated',
        description: 'This provider is now set as default',
      });
    } catch (err) {
      toast({
        title: 'Update failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setActioningId(null);
    }
  };

  const handleToggleActive = async (providerId: string, isActive: boolean) => {
    setActioningId(providerId);
    try {
      const res = await fetch(`/api/providers/${providerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update provider');
      setProviders(prev => prev.map(p => p.id === providerId ? { ...p, is_active: !isActive } : p));
      toast({
        title: isActive ? 'Provider deactivated' : 'Provider activated',
        description: `Provider has been ${isActive ? 'deactivated' : 'activated'} successfully`,
      });
    } catch (err) {
      toast({
        title: 'Update failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setActioningId(null);
    }
  };

  const handleDelete = async (providerId: string) => {
    if (!confirm('Delete this provider? This cannot be undone.')) return;
    setActioningId(providerId);
    try {
      const res = await fetch(`/api/providers/${providerId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete provider');
      setProviders(prev => prev.filter(p => p.id !== providerId));
      toast({ title: 'Provider deleted' });
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setActioningId(null);
    }
  };

  const handleCreate = async () => {
    if (!form.name || !form.slug || !form.provider_type) {
      toast({ title: 'Missing fields', description: 'Name, slug and provider type are required', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create provider');
      setProviders(prev => [...prev, data.provider]);
      setIsDialogOpen(false);
      setForm({
        name: '',
        slug: '',
        provider_type: 'paystack',
        api_public_key: '',
        api_secret_key: '',
        api_environment: 'test',
        merchant_id: '',
        currency: 'KES',
      });
      toast({ title: 'Provider added', description: `${data.provider.name} has been created` });
    } catch (err) {
      toast({
        title: 'Failed to create provider',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payment Providers</h1>
            <p className="text-muted-foreground">
              Manage your payment gateways and check balances
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Provider
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Payment Provider</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Payhero (Production)"
                    value={form.name}
                    onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    placeholder="e.g. payhero"
                    value={form.slug}
                    onChange={(e) => setForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="provider">Provider Type</Label>
                  <Select value={form.provider_type} onValueChange={(v) => setForm(f => ({ ...f, provider_type: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDER_TYPES.map(pt => (
                        <SelectItem key={pt.value} value={pt.value}>{pt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publicKey">Public Key / Consumer Key</Label>
                  <Input
                    id="publicKey"
                    type="password"
                    placeholder="pk_test_xxxxx"
                    value={form.api_public_key}
                    onChange={(e) => setForm(f => ({ ...f, api_public_key: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secretKey">Secret Key / Consumer Secret</Label>
                  <Input
                    id="secretKey"
                    type="password"
                    placeholder="sk_test_xxxxx"
                    value={form.api_secret_key}
                    onChange={(e) => setForm(f => ({ ...f, api_secret_key: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="merchantId">Merchant / Channel / Shortcode ID</Label>
                  <Input
                    id="merchantId"
                    placeholder="Optional"
                    value={form.merchant_id}
                    onChange={(e) => setForm(f => ({ ...f, merchant_id: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Input
                    id="currency"
                    placeholder="KES"
                    value={form.currency}
                    onChange={(e) => setForm(f => ({ ...f, currency: e.target.value.toUpperCase() }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="environment">Environment</Label>
                  <Select value={form.api_environment} onValueChange={(v) => setForm(f => ({ ...f, api_environment: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">Test</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={handleCreate} disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {saving ? 'Adding...' : 'Add Provider'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search providers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredProviders.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            No payment providers configured yet. Click &quot;Add Provider&quot; to get started.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProviders.map((provider) => (
              <Card key={provider.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Wallet className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{provider.name}</CardTitle>
                        <p className="text-sm text-muted-foreground capitalize">
                          {provider.provider_type}
                        </p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={actioningId === provider.id}>
                          {actioningId === provider.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleSetDefault(provider.id)} disabled={provider.is_default}>
                          Set as Default
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleActive(provider.id, provider.is_active)}>
                          {provider.is_active ? 'Deactivate' : 'Activate'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(provider.id)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Balance</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{formatCurrency(provider.balance)}</span>
                      <span className="text-sm text-muted-foreground">{provider.currency}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Environment</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      provider.api_environment === 'live'
                        ? 'bg-green-500/10 text-green-500'
                        : 'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {provider.api_environment}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <div className="flex items-center gap-2">
                      {provider.is_active ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className="text-sm">{provider.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>
                  {provider.is_default && (
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Default Provider</span>
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleRefreshBalance(provider.id)}
                    disabled={refreshingId === provider.id}
                  >
                    <RefreshCw className={`mr-2 h-4 w-4 ${refreshingId === provider.id ? 'animate-spin' : ''}`} />
                    {refreshingId === provider.id ? 'Refreshing...' : 'Refresh Balance'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
