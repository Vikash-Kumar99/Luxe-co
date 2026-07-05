'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { api } from '@/lib/api';
import { Order } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminOrdersPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  const fetchOrders = () => {
    api.get<Order[]>('/orders/admin/all?limit=50').then((res) => {
      setOrders(res.data || []);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchOrders();
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  if (isLoading || loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4">
          <h1 className="font-serif text-3xl text-charcoal mb-8">Orders</h1>
          <div className="bg-white rounded-sm border border-charcoal/5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal/5 text-left text-charcoal/50">
                  <th className="p-4">Order</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-charcoal/5">
                    <td className="p-4 font-medium">#{order.orderNumber}</td>
                    <td className="p-4 text-charcoal/60">{(order.user as { email?: string })?.email || '—'}</td>
                    <td className="p-4 text-charcoal/60">{formatDate(order.createdAt)}</td>
                    <td className="p-4 font-medium">{formatPrice(order.total)}</td>
                    <td className="p-4"><Badge>{order.status}</Badge></td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        className="text-xs border border-charcoal/15 rounded-sm px-2 py-1"
                      >
                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
