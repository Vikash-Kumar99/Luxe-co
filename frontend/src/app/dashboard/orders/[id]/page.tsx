'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { PageLoader } from '@/components/ui/PageLoader';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { api } from '@/lib/api';
import { Order } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

export default function OrderDetailPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated && params.id) {
      api.get<Order>(`/orders/${params.id}`).then((res) => setOrder(res.data!)).catch(() => router.push('/dashboard/orders'));
    }
  }, [isAuthenticated, params.id, router]);

  if (authLoading || !order) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs items={[{ label: 'Orders', href: '/dashboard/orders' }, { label: order.orderNumber }]} />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl text-charcoal">Order #{order.orderNumber}</h1>
          <p className="text-sm text-charcoal/50 mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <Badge>{order.status}</Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-sm border border-charcoal/5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-charcoal mb-4">Shipping</h2>
          <p className="text-sm text-charcoal/70">
            {order.shippingAddress.fullName}<br />
            {order.shippingAddress.street}<br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
            {order.shippingAddress.country}
          </p>
          {order.trackingNumber && (
            <p className="text-sm text-accent mt-3">Tracking: {order.trackingNumber}</p>
          )}
        </div>
        <div className="bg-white p-6 rounded-sm border border-charcoal/5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-charcoal mb-4">Payment</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/50">Method</dt><dd className="capitalize">{order.paymentMethod}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal/50">Status</dt><dd className="capitalize">{order.paymentStatus}</dd></div>
            {order.paymentId && <div className="flex justify-between"><dt className="text-charcoal/50">Payment ID</dt><dd className="text-xs">{order.paymentId}</dd></div>}
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-sm border border-charcoal/5">
        <div className="p-6 border-b border-charcoal/5">
          <h2 className="font-serif text-xl text-charcoal">Items</h2>
        </div>
        {order.items.map((item, i) => (
          <div key={i} className="flex gap-4 p-6 border-b border-charcoal/5 last:border-0">
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-sm bg-warm-gray">
              <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-charcoal">{item.name}</p>
              <p className="text-xs text-charcoal/50">Qty: {item.quantity}</p>
            </div>
            <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
        <div className="p-6 bg-warm-gray/50 space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.shippingCost)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
          <div className="flex justify-between font-semibold text-base pt-2 border-t border-charcoal/10">
            <span>Total</span><span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <Link href="/dashboard/orders" className="inline-block mt-6 text-sm text-accent hover:underline">
        ← Back to Orders
      </Link>
    </div>
  );
}
