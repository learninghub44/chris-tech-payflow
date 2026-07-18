'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Download, Printer, Mail, MoreVertical, Eye } from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function ReceiptsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with real data from Supabase
  const receipts = [
    {
      id: '1',
      receipt_number: 'RCT-2024-0001',
      customer_name: 'John Doe',
      amount: 50000,
      currency: 'NGN',
      payment_method: 'card',
      date: '2024-01-15T10:30:00Z',
      status: 'success',
      reference: 'CHRIS-1234567890-ABCDEF',
    },
    {
      id: '2',
      receipt_number: 'RCT-2024-0002',
      customer_name: 'Jane Smith',
      amount: 75000,
      currency: 'NGN',
      payment_method: 'bank_transfer',
      date: '2024-01-15T09:15:00Z',
      status: 'success',
      reference: 'CHRIS-1234567891-GHIJKL',
    },
    {
      id: '3',
      receipt_number: 'RCT-2024-0003',
      customer_name: 'Bob Johnson',
      amount: 25000,
      currency: 'NGN',
      payment_method: 'card',
      date: '2024-01-15T08:00:00Z',
      status: 'success',
      reference: 'CHRIS-1234567892-MNOPQR',
    },
    {
      id: '4',
      receipt_number: 'RCT-2024-0004',
      customer_name: 'Alice Brown',
      amount: 100000,
      currency: 'NGN',
      payment_method: 'ussd',
      date: '2024-01-14T16:45:00Z',
      status: 'success',
      reference: 'CHRIS-1234567893-STUVWX',
    },
  ];

  const filteredReceipts = receipts.filter(receipt =>
    receipt.receipt_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    receipt.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    receipt.reference.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownloadPDF = (receiptNumber: string) => {
    // Implement PDF download using jsPDF
    console.log('Downloading PDF for receipt:', receiptNumber);
  };

  const handlePrint = (receiptNumber: string) => {
    window.print();
  };

  const handleSendEmail = (receiptNumber: string) => {
    // Implement email sending using Resend
    console.log('Sending email for receipt:', receiptNumber);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Receipts</h1>
          <p className="text-muted-foreground">
            View and manage payment receipts
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search receipts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredReceipts.map((receipt) => (
            <Card key={receipt.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-semibold">{receipt.receipt_number}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        receipt.status === 'success' 
                          ? 'bg-success/10 text-success' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        {receipt.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Customer: {receipt.customer_name}
                    </p>
                    <p className="text-sm text-muted-foreground mb-1">
                      Reference: {receipt.reference}
                    </p>
                    <p className="text-sm text-muted-foreground mb-1">
                      Method: {receipt.payment_method.replace('_', ' ')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Date: {formatDateTime(receipt.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{formatCurrency(receipt.amount)}</p>
                    <p className="text-sm text-muted-foreground">{receipt.currency}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleDownloadPDF(receipt.receipt_number)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handlePrint(receipt.receipt_number)}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSendEmail(receipt.receipt_number)}>
                        <Mail className="mr-2 h-4 w-4" />
                        Send Email
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
