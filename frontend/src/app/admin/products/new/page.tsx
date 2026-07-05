'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { ProductForm, ProductFormValues } from '@/components/admin/ProductForm';
import { api } from '@/lib/api';
import { Category } from '@/types';

export default function NewProductPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    api.get<Category[]>('/products/categories/all').then((res) => setCategories(res.data || []));
  }, []);

  const onSubmit = async (data: ProductFormValues) => {
    setError('');
    try {
      const slug = data.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-');
      const payload = {
        ...data,
        slug,
        compareAtPrice: Number.isNaN(data.compareAtPrice as number) ? undefined : data.compareAtPrice,
        images: data.images.split(',').map((s) => s.trim()).filter(Boolean),
        tags: [],
        attributes: [],
      };
      await api.post('/products', payload);
      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product');
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4 max-w-2xl">
          <h1 className="font-serif text-3xl text-charcoal mb-8">Add Product</h1>
          <ProductForm categories={categories} submitLabel="Create Product" error={error} onSubmit={onSubmit} />
        </div>
      </div>
    </div>
  );
}
