'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { Save, Building2, CreditCard, Mail, Globe, FileText, Wallet } from 'lucide-react';

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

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
                <div className="space-y-2">
                  <Label htmlFor="paystackPublicKey">Paystack Public Key *</Label>
                  <Input id="paystackPublicKey" type="password" placeholder="pk_test_xxxxx" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paystackSecretKey">Paystack Secret Key *</Label>
                  <Input id="paystackSecretKey" type="password" placeholder="sk_test_xxxxx" />
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    These keys are used to process payments through Paystack. 
                    Keep your secret key secure and never share it.
                  </p>
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="providers">
            <Card>
              <CardHeader>
                <CardTitle>Payment Provider Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="payheroPublicKey">Payhero Public Key *</Label>
                  <Input id="payheroPublicKey" type="password" placeholder="pk_xxxxx" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payheroSecretKey">Payhero Secret Key *</Label>
                  <Input id="payheroSecretKey" type="password" placeholder="sk_xxxxx" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mpesaApiKey">M-Pesa API Key *</Label>
                  <Input id="mpesaApiKey" type="password" placeholder="mpesa_xxxxx" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mpesaSecret">M-Pesa Secret *</Label>
                  <Input id="mpesaSecret" type="password" placeholder="secret_xxxxx" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mpesaShortcode">M-Pesa Shortcode *</Label>
                  <Input id="mpesaShortcode" placeholder="174379" />
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Configure your payment provider credentials here. These keys are used to process payments through different providers. Keep your secret keys secure and never share them.
                  </p>
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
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
                  <Label htmlFor="resendApiKey">Resend API Key *</Label>
                  <Input id="resendApiKey" type="password" placeholder="re_xxxxx" />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fromEmail">From Email *</Label>
                    <Input id="fromEmail" type="email" defaultValue="noreply@christech.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supportEmail">Support Email *</Label>
                    <Input id="supportEmail" type="email" defaultValue="support@christech.com" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoiceFooter">Invoice Footer</Label>
                  <Input id="invoiceFooter" placeholder="Thank you for your business!" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receiptFooter">Receipt Footer</Label>
                  <Input id="receiptFooter" placeholder="Payment processed successfully" />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Notification Preferences</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notifyPaymentSuccess" defaultChecked className="rounded" />
                      <Label htmlFor="notifyPaymentSuccess">Send payment success emails</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notifyPaymentFailed" defaultChecked className="rounded" />
                      <Label htmlFor="notifyPaymentFailed">Send payment failed emails</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notifyWeeklySummary" className="rounded" />
                      <Label htmlFor="notifyWeeklySummary">Send weekly revenue summary</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="notifyMonthlySummary" defaultChecked className="rounded" />
                      <Label htmlFor="notifyMonthlySummary">Send monthly revenue summary</Label>
                    </div>
                  </div>
                </div>

                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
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
