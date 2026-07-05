'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Package, Heart, MapPin } from 'lucide-react';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
    if (!isLoading && user?.role === 'admin') router.push('/admin');
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading || !user) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="mb-6">
            <h2 className="font-serif text-xl text-charcoal">{user.name}</h2>
            <p className="text-sm text-charcoal/50">{user.email}</p>
          </div>
          <Sidebar type="dashboard" />
          <button onClick={logout} className="mt-6 text-sm text-red-600 hover:underline">
            Sign Out
          </button>
        </aside>

        <div className="lg:col-span-3">
          <h1 className="font-serif text-3xl text-charcoal mb-8">My Account</h1>

          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {[
              { icon: Package, label: 'Orders', href: '/dashboard/orders', desc: 'Track & manage' },
              { icon: Heart, label: 'Wishlist', href: '/dashboard/wishlist', desc: 'Saved items' },
              { icon: MapPin, label: 'Addresses', href: '/dashboard/settings', desc: 'Manage addresses' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="p-6 bg-white rounded-sm border border-charcoal/5 hover:border-accent/30 transition-colors group"
              >
                <item.icon className="h-6 w-6 text-accent mb-3" />
                <h3 className="font-medium text-charcoal group-hover:text-accent transition-colors">{item.label}</h3>
                <p className="text-xs text-charcoal/50 mt-1">{item.desc}</p>
              </Link>
            ))}
          </div>

          <div className="bg-white p-6 rounded-sm border border-charcoal/5">
            <h2 className="font-serif text-xl text-charcoal mb-4">Account Details</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal/50">Name</dt><dd className="font-medium">{user.name}</dd></div>
              <div className="flex justify-between"><dt className="text-charcoal/50">Email</dt><dd className="font-medium">{user.email}</dd></div>
              {user.phone && <div className="flex justify-between"><dt className="text-charcoal/50">Phone</dt><dd className="font-medium">{user.phone}</dd></div>}
            </dl>
            <Link href="/dashboard/settings" className="inline-block mt-4 text-sm text-accent hover:underline">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
