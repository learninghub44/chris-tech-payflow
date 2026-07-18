'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, FileText, Filter } from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';

export default function TransactionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Mock data - replace with real data from Supabase
  const transactions = [
    {
      id: '1',
      reference: 'CHRIS-1234567890-ABCDEF',
      amount: 50000,
      currency: 'NGN',
      customer_name: 'John Doe',
      customer_email: 'john@example.com',
      payment_method: 'card',
      status: 'success',
      created_at: '2024-01-15T10:30:00Z',
    },
    {
      id: '2',
      reference: 'CHRIS-1234567891-GHIJKL',
      amount: 75000,
      currency: 'NGN',
      customer_name: 'Jane Smith',
      customer_email: 'jane@example.com',
      payment_method: 'bank_transfer',
      status: 'success',
      created_at: '2024-01-15T09:15:00Z',
    },
    {
      id: '3',
      reference: 'CHRIS-1234567892-MNOPQR',
      amount: 25000,
      currency: 'NGN',
      customer_name: 'Bob Johnson',
      customer_email: 'bob@example.com',
      payment_method: 'card',
      status: 'pending',
      created_at: '2024-01-15T08:00:00Z',
    },
    {
      id: '4',
      reference: 'CHRIS-1234567893-STUVWX',
      amount: 100000,
      currency: 'NGN',
      customer_name: 'Alice Brown',
      customer_email: 'alice@example.com',
      payment_method: 'ussd',
      status: 'success',
      created_at: '2024-01-14T16:45:00Z',
    },
    {
      id: '5',
      reference: 'CHRIS-1234567894-YZABCD',
      amount: 45000,
      currency: 'NGN',
      customer_name: 'Charlie Wilson',
      customer_email: 'charlie@example.com',
      payment_method: 'card',
      status: 'failed',
      created_at: '2024-01-14T15:30:00Z',
    },
  ];

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.customer_email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
    
    const matchesDate = dateFilter === 'all' || 
      (dateFilter === 'today' && new Date(transaction.created_at).toDateString() === new Date().toDateString()) ||
      (dateFilter === 'week' && new Date(transaction.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
      (dateFilter === 'month' && new Date(transaction.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleExportCSV = () => {
    const headers = ['Reference', 'Customer', 'Email', 'Amount', 'Currency', 'Method', 'Status', 'Date'];
    const rows = filteredTransactions.map(t => [
      t.reference,
      t.customer_name,
      t.customer_email,
      t.amount,
      t.currency,
      t.payment_method,
      t.status,
      t.created_at,
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleExportExcel = () => {
    // Implement Excel export using a library like xlsx
    console.log('Export to Excel');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">
            View and manage all payment transactions
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" onClick={handleExportCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  CSV
                </Button>
                <Button variant="outline" onClick={handleExportExcel}>
                  <FileText className="mr-2 h-4 w-4" />
                  Excel
                </Button>
                <Button variant="outline" onClick={handlePrint}>
                  <Filter className="mr-2 h-4 w-4" />
                  Print
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 font-medium">Reference</th>
                    <th className="text-left p-4 font-medium">Customer</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">Amount</th>
                    <th className="text-left p-4 font-medium">Method</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-border hover:bg-muted/50">
                      <td className="p-4 font-mono text-sm">{transaction.reference}</td>
                      <td className="p-4">{transaction.customer_name}</td>
                      <td className="p-4 text-muted-foreground">{transaction.customer_email}</td>
                      <td className="p-4 font-semibold">{formatCurrency(transaction.amount)}</td>
                      <td className="p-4 capitalize">{transaction.payment_method.replace('_', ' ')}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          transaction.status === 'success' 
                            ? 'bg-success/10 text-success' 
                            : transaction.status === 'pending'
                            ? 'bg-warning/10 text-warning'
                            : 'bg-error/10 text-error'
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDateTime(transaction.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredTransactions.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No transactions found matching your filters
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
