'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, RefreshCw, Wallet, CreditCard, CheckCircle2, XCircle, MoreVertical } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatCurrency } from '@/lib/utils';

export default function ProvidersPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  // Mock data - replace with real data from Supabase
  const providers = [
    {
      id: '1',
      name: 'Paystack',
      slug: 'paystack',
      provider_type: 'paystack',
      logo_url: null,
      api_environment: 'test',
      is_active: true,
      is_default: true,
      balance: 1250000,
      currency: 'NGN',
      last_balance_check: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Payhero',
      slug: 'payhero',
      provider_type: 'payhero',
      logo_url: null,
      api_environment: 'test',
      is_active: true,
      is_default: false,
      balance: 500000,
      currency: 'NGN',
      last_balance_check: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'M-Pesa',
      slug: 'mpesa',
      provider_type: 'mpesa',
      logo_url: null,
      api_environment: 'test',
      is_active: false,
      is_default: false,
      balance: 0,
      currency: 'KES',
      last_balance_check: null,
    },
  ];

  const filteredProviders = providers.filter(provider =>
    provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    provider.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefreshBalance = async (providerId: string) => {
    setRefreshingId(providerId);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    toast({
      title: 'Balance updated',
      description: 'Provider balance has been refreshed successfully',
    });
    setRefreshingId(null);
  };

  const handleSetDefault = async (providerId: string) => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: 'Default provider updated',
      description: 'This provider is now set as default',
    });
    setLoading(false);
  };

  const handleToggleActive = async (providerId: string, isActive: boolean) => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: isActive ? 'Provider deactivated' : 'Provider activated',
      description: `Provider has been ${isActive ? 'deactivated' : 'activated'} successfully`,
    });
    setLoading(false);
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
                  <Label htmlFor="provider">Provider Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paystack">Paystack</SelectItem>
                      <SelectItem value="payhero">Payhero</SelectItem>
                      <SelectItem value="mpesa">M-Pesa</SelectItem>
                      <SelectItem value="flutterwave">Flutterwave</SelectItem>
                      <SelectItem value="interswitch">Interswitch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publicKey">Public Key</Label>
                  <Input id="publicKey" type="password" placeholder="pk_test_xxxxx" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secretKey">Secret Key</Label>
                  <Input id="secretKey" type="password" placeholder="sk_test_xxxxx" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="environment">Environment</Label>
                  <Select defaultValue="test">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">Test</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={() => setIsDialogOpen(false)}>
                  Add Provider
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
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleSetDefault(provider.id)}>
                        Set as Default
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleActive(provider.id, provider.is_active)}>
                        {provider.is_active ? 'Deactivate' : 'Activate'}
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
      </div>
    </DashboardLayout>
  );
}
