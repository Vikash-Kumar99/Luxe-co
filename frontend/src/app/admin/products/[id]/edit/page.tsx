'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { ProductForm, ProductFormValues } from '@/components/admin/ProductForm';
import { api } from '@/lib/api';
import { Category, Product } from '@/types';

export default function EditProductPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const productId = String(params.id);
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    Promise.all([
      api.get<Category[]>('/products/categories/all'),
      api.get<{ product: Product; reviews: unknown[] }>(`/products/${productId}`),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.data || []);
        setProduct(prodRes.data!.product);
      })
      .catch(() => router.push('/admin/products'))
      .finally(() => setLoading(false));
  }, [productId, router]);

  const onSubmit = async (data: ProductFormValues) => {
    setError('');
    try {
      await api.put(`/products/${productId}`, {
        ...data,
        compareAtPrice: Number.isNaN(data.compareAtPrice as number) ? undefined : data.compareAtPrice,
        images: data.images.split(',').map((s) => s.trim()).filter(Boolean),
      });
      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product');
    }
  };

  if (isLoading || loading || !product) return <PageLoader />;

  const categoryId =
    typeof product.category === 'object' ? product.category._id : product.category;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4 max-w-2xl">
          <h1 className="font-serif text-3xl text-charcoal mb-8">Edit Product</h1>
          <ProductForm
            categories={categories}
            submitLabel="Save Changes"
            error={error}
            onSubmit={onSubmit}
            defaultValues={{
              name: product.name,
              description: product.description,
              shortDescription: product.shortDescription,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              category: categoryId,
              brand: product.brand,
              sku: product.sku,
              stock: product.stock,
              images: product.images.join(', '),
              isFeatured: product.isFeatured,
            }}
          />
        </div>
      </div>
    </div>
  );
}
