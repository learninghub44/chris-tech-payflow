'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Download, Printer, Mail, MoreVertical, Eye, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function InvoicesPage() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  // Mock data - replace with real data from Supabase
  const invoices = [
    {
      id: '1',
      invoice_number: 'INV-2024-0001',
      customer_name: 'John Doe',
      description: 'Web Development Services',
      amount: 500000,
      tax: 50000,
      discount: 0,
      total_amount: 550000,
      due_date: '2024-02-15',
      status: 'paid',
      paid_at: '2024-01-20',
    },
    {
      id: '2',
      invoice_number: 'INV-2024-0002',
      customer_name: 'Jane Smith',
      description: 'Consulting Services',
      amount: 250000,
      tax: 25000,
      discount: 10000,
      total_amount: 265000,
      due_date: '2024-02-20',
      status: 'sent',
      paid_at: null,
    },
    {
      id: '3',
      invoice_number: 'INV-2024-0003',
      customer_name: 'Bob Johnson',
      description: 'Mobile App Development',
      amount: 750000,
      tax: 75000,
      discount: 0,
      total_amount: 825000,
      due_date: '2024-01-10',
      status: 'overdue',
      paid_at: null,
    },
  ];

  const handleDownloadPDF = (invoiceNumber: string) => {
    toast({
      title: 'Downloading PDF',
      description: `Invoice ${invoiceNumber} PDF is being downloaded`,
    });
  };

  const handlePrint = (invoiceNumber: string) => {
    toast({
      title: 'Printing invoice',
      description: `Invoice ${invoiceNumber} is being sent to printer`,
    });
  };

  const handleSendEmail = (invoiceNumber: string) => {
    toast({
      title: 'Email sent',
      description: `Invoice ${invoiceNumber} has been sent to customer`,
    });
  };

  const handleDelete = (id: string) => {
    toast({
      title: 'Invoice deleted',
      description: 'Invoice has been deleted successfully',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
            <p className="text-muted-foreground">
              Create and manage invoices for your customers
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Invoice</DialogTitle>
              </DialogHeader>
              <CreateInvoiceForm onClose={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {invoices.map((invoice) => (
            <Card key={invoice.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-semibold">{invoice.invoice_number}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        invoice.status === 'paid' 
                          ? 'bg-success/10 text-success' 
                          : invoice.status === 'sent'
                          ? 'bg-primary/10 text-primary'
                          : invoice.status === 'overdue'
                          ? 'bg-error/10 text-error'
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-2">{invoice.description}</p>
                    <p className="text-sm text-muted-foreground">
                      Customer: {invoice.customer_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Due: {formatDate(invoice.due_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{formatCurrency(invoice.total_amount)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(invoice.amount)} + {formatCurrency(invoice.tax)} tax
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleDownloadPDF(invoice.invoice_number)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handlePrint(invoice.invoice_number)}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSendEmail(invoice.invoice_number)}>
                        <Mail className="mr-2 h-4 w-4" />
                        Send Email
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(invoice.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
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

function CreateInvoiceForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: 'Invoice created',
      description: 'Invoice has been created successfully',
    });

    setLoading(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="customer">Customer *</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">John Doe</SelectItem>
              <SelectItem value="2">Jane Smith</SelectItem>
              <SelectItem value="3">Bob Johnson</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="invoiceNumber">Invoice Number *</Label>
          <Input id="invoiceNumber" placeholder="INV-2024-0001" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Input id="description" placeholder="Web Development Services" required />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount *</Label>
          <Input id="amount" type="number" placeholder="500000" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tax">Tax (%)</Label>
          <Input id="tax" type="number" placeholder="10" defaultValue="10" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="discount">Discount</Label>
          <Input id="discount" type="number" placeholder="0" defaultValue="0" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dueDate">Due Date *</Label>
        <Input id="dueDate" type="date" required />
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>₦500,000.00</span>
        </div>
        <div className="flex justify-between">
          <span>Tax (10%):</span>
          <span>₦50,000.00</span>
        </div>
        <div className="flex justify-between">
          <span>Discount:</span>
          <span>-₦0.00</span>
        </div>
        <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t">
          <span>Total:</span>
          <span>₦550,000.00</span>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Invoice'}
        </Button>
      </div>
    </form>
  );
}
