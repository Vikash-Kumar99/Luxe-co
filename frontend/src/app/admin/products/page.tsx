'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/PageLoader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { Plus, Pencil } from 'lucide-react';

export default function AdminProductsPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.push('/login');
      else if (user?.role !== 'admin') router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get<Product[]>('/products/admin/all?limit=50').then((res) => {
        setProducts(res.data || []);
        setLoading(false);
      });
    }
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this product?')) return;
    await api.delete(`/products/${id}`);
    setProducts(products.filter((p) => p._id !== id));
  };

  if (isLoading || loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-1"><Sidebar type="admin" /></aside>
        <div className="lg:col-span-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="font-serif text-3xl text-charcoal">Products</h1>
            <Link href="/admin/products/new">
              <Button size="sm"><Plus className="h-4 w-4" /> Add Product</Button>
            </Link>
          </div>

          <div className="bg-white rounded-sm border border-charcoal/5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-charcoal/5 text-left text-charcoal/50">
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">SKU</th>
                  <th className="p-4 font-medium">Price</th>
                  <th className="p-4 font-medium">Stock</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b border-charcoal/5 last:border-0">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-sm overflow-hidden bg-warm-gray shrink-0">
                          {product.images[0] && (
                            <Image src={product.images[0]} alt="" fill sizes="40px" className="object-cover" />
                          )}
                        </div>
                        <span className="font-medium line-clamp-1">{product.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-charcoal/60">{product.sku}</td>
                    <td className="p-4">{formatPrice(product.price)}</td>
                    <td className="p-4">{product.stock}</td>
                    <td className="p-4">
                      <Badge variant={product.isActive ? 'success' : 'danger'}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link href={`/admin/products/${product._id}/edit`}>
                          <button className="p-1.5 text-charcoal/50 hover:text-accent" aria-label="Edit">
                            <Pencil className="h-4 w-4" />
                          </button>
                        </Link>
                        <button onClick={() => handleDelete(product._id)} className="text-xs text-red-500 hover:underline">
                          Deactivate
                        </button>
                      </div>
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
