'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { Order } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'accent'> = {
  pending: 'warning',
  confirmed: 'accent',
  processing: 'accent',
  shipped: 'default',
  delivered: 'success',
  cancelled: 'danger',
};

export default function OrdersPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      api.get<Order[]>('/orders/my').then((res) => {
        setOrders(res.data || []);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [isAuthenticated]);

  if (authLoading || loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 hidden lg:block">
          <Sidebar type="dashboard" />
        </aside>
        <div className="lg:col-span-3">
          <h1 className="font-serif text-3xl text-charcoal mb-8">My Orders</h1>
          {orders.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-charcoal/50 mb-4">No orders yet</p>
              <Link href="/shop" className="text-accent hover:underline text-sm">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order._id}
                  href={`/dashboard/orders/${order._id}`}
                  className="block bg-white p-6 rounded-sm border border-charcoal/5 hover:border-accent/30 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-charcoal">#{order.orderNumber}</p>
                      <p className="text-sm text-charcoal/50 mt-1">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={statusVariant[order.status] || 'default'}>
                        {order.status}
                      </Badge>
                      <span className="font-semibold text-charcoal">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                  <p className="text-sm text-charcoal/50 mt-3">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
