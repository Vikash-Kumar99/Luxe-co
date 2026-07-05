'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { Coupon } from '@/types';
import { formatDate } from '@/lib/utils';
import { Plus } from 'lucide-react';

const couponSchema = z.object({
  code: z.string().min(3),
  description: z.string().optional(),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0),
  minOrderAmount: z.number().min(0),
  maxDiscount: z.number().optional(),
  usageLimit: z.number().min(1),
  expiresAt: z.string().min(1),
});

type CouponForm = z.infer<typeof couponSchema>;

export default function AdminCouponsPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<CouponForm>({
    resolver: zodResolver(couponSchema),
    defaultValues: { type: 'percentage', minOrderAmount: 0, usageLimit: 100 },
  });

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  const fetchCoupons = () => {
    api.get<Coupon[]>('/coupons').then((res) => setCoupons(res.data || []));
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchCoupons();
  }, [user]);

  const onSubmit = async (data: CouponForm) => {
    await api.post('/coupons', data);
    reset();
    setShowForm(false);
    fetchCoupons();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    await api.delete(`/coupons/${id}`);
    fetchCoupons();
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="font-serif text-3xl text-charcoal">Coupons</h1>
            <Button size="sm" onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4" /> New Coupon
            </Button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-sm border border-charcoal/5 mb-6 grid sm:grid-cols-2 gap-4">
              <Input label="Code" id="code" {...register('code')} />
              <Select label="Type" id="type" options={[{ value: 'percentage', label: 'Percentage' }, { value: 'fixed', label: 'Fixed Amount' }]} {...register('type')} />
              <Input label="Value" id="value" type="number" {...register('value', { valueAsNumber: true })} />
              <Input label="Min Order" id="minOrderAmount" type="number" {...register('minOrderAmount', { valueAsNumber: true })} />
              <Input label="Max Discount" id="maxDiscount" type="number" {...register('maxDiscount', { valueAsNumber: true })} />
              <Input label="Usage Limit" id="usageLimit" type="number" {...register('usageLimit', { valueAsNumber: true })} />
              <Input label="Expires At" id="expiresAt" type="date" {...register('expiresAt')} />
              <div className="sm:col-span-2 flex gap-3">
                <Button type="submit" isLoading={isSubmitting}>Create</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-sm border border-charcoal/5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal/5 text-left text-charcoal/50">
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Used</th>
                  <th className="p-4">Expires</th>
                  <th className="p-4">Status</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon._id} className="border-b border-charcoal/5">
                    <td className="p-4 font-mono font-medium">{coupon.code}</td>
                    <td className="p-4">{coupon.type === 'percentage' ? `${coupon.value}%` : `$${coupon.value}`}</td>
                    <td className="p-4">${coupon.minOrderAmount}</td>
                    <td className="p-4">{coupon.usedCount}/{coupon.usageLimit}</td>
                    <td className="p-4">{formatDate(coupon.expiresAt)}</td>
                    <td className="p-4"><Badge variant={coupon.isActive ? 'success' : 'danger'}>{coupon.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="p-4">
                      <button onClick={() => handleDelete(coupon._id)} className="text-xs text-red-500 hover:underline">Delete</button>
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
