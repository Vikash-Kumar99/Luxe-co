'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { api } from '@/lib/api';
import { OrderStats } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-react';

export default function AdminPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [stats, setStats] = useState<OrderStats | null>(null);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get<OrderStats>('/orders/stats').then((res) => setStats(res.data!)).catch(() => {});
    }
  }, [user]);

  if (isLoading || !user) return <PageLoader />;

  const statCards = [
    { label: 'Revenue', value: formatPrice(stats?.revenue || 0), icon: DollarSign },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingCart },
    { label: 'Pending Orders', value: stats?.pendingOrders || 0, icon: Package },
    { label: 'Quick Link', value: 'Manage', icon: Users, href: '/admin/customers' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1">
          <Sidebar type="admin" />
        </aside>
        <div className="lg:col-span-4">
          <h1 className="font-serif text-3xl text-charcoal mb-8">Admin Dashboard</h1>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((card) => (
              <div key={card.label} className="bg-white p-6 rounded-sm border border-charcoal/5">
                <card.icon className="h-5 w-5 text-accent mb-3" />
                <p className="text-2xl font-semibold text-charcoal">{card.value}</p>
                <p className="text-sm text-charcoal/50 mt-1">{card.label}</p>
                {card.href && (
                  <Link href={card.href} className="text-xs text-accent hover:underline mt-2 inline-block">
                    View customers →
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-sm border border-charcoal/5">
            <div className="p-6 border-b border-charcoal/5 flex justify-between items-center">
              <h2 className="font-serif text-xl text-charcoal">Recent Orders</h2>
              <Link href="/admin/orders" className="text-sm text-accent hover:underline">View All</Link>
            </div>
            {stats?.recentOrders?.length ? (
              <div className="divide-y divide-charcoal/5">
                {stats.recentOrders.map((order) => (
                  <div key={order._id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">#{order.orderNumber}</p>
                      <p className="text-xs text-charcoal/50">
                        {(order.user as { name?: string })?.name || 'Customer'} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                      <p className="text-xs text-charcoal/50 capitalize">{order.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-8 text-center text-charcoal/50 text-sm">No orders yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
