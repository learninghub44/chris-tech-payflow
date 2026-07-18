export const dynamic = 'force-dynamic';

import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  CreditCard,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  // Mock data - replace with real data from Supabase
  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(2450000),
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
    },
    {
      title: 'Revenue Today',
      value: formatCurrency(125000),
      change: '+8.2%',
      trend: 'up',
      icon: TrendingUp,
    },
    {
      title: 'Active Links',
      value: '24',
      change: '+3',
      trend: 'up',
      icon: CreditCard,
    },
    {
      title: 'Total Customers',
      value: '1,234',
      change: '+5.1%',
      trend: 'up',
      icon: Users,
    },
  ];

  const recentTransactions = [
    { id: 1, customer: 'John Doe', amount: 50000, status: 'success', date: '2 mins ago' },
    { id: 2, customer: 'Jane Smith', amount: 75000, status: 'success', date: '15 mins ago' },
    { id: 3, customer: 'Bob Johnson', amount: 25000, status: 'pending', date: '1 hour ago' },
    { id: 4, customer: 'Alice Brown', amount: 100000, status: 'success', date: '2 hours ago' },
    { id: 5, customer: 'Charlie Wilson', amount: 45000, status: 'failed', date: '3 hours ago' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your payment activity and performance
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="flex items-center text-xs text-muted-foreground">
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="mr-1 h-3 w-3 text-success" />
                  ) : (
                    <ArrowDownRight className="mr-1 h-3 w-3 text-error" />
                  )}
                  <span className={stat.trend === 'up' ? 'text-success' : 'text-error'}>
                    {stat.change}
                  </span>
                  <span className="ml-1">from last month</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Chart placeholder - Add Recharts integration here
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center">
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {transaction.customer}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.date}
                      </p>
                    </div>
                    <div className="font-medium">
                      {formatCurrency(transaction.amount)}
                    </div>
                    <div className={`ml-2 text-xs px-2 py-1 rounded-full ${
                      transaction.status === 'success' 
                        ? 'bg-success/10 text-success' 
                        : transaction.status === 'pending'
                        ? 'bg-warning/10 text-warning'
                        : 'bg-error/10 text-error'
                    }`}>
                      {transaction.status}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
