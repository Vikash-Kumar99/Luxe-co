'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { User } from '@/types';
import { formatDate } from '@/lib/utils';

export default function AdminCustomersPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [customers, setCustomers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      api.get<User[]>(`/auth/users${params}`).then((res) => {
        setCustomers(res.data || []);
        setLoading(false);
      });
    }
  }, [user, search]);

  if (isLoading || loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4">
          <h1 className="font-serif text-3xl text-charcoal mb-8">Customers</h1>
          <div className="mb-6 max-w-sm">
            <Input id="search" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="bg-white rounded-sm border border-charcoal/5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal/5 text-left text-charcoal/50">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id} className="border-b border-charcoal/5">
                    <td className="p-4 font-medium">{customer.name}</td>
                    <td className="p-4 text-charcoal/60">{customer.email}</td>
                    <td className="p-4 capitalize">{customer.role}</td>
                    <td className="p-4 text-charcoal/60">{customer.createdAt ? formatDate(customer.createdAt) : '—'}</td>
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
