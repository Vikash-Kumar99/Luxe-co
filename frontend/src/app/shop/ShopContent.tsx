'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductFilters } from '@/components/product/ProductFilters';
import { Pagination } from '@/components/ui/Pagination';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { Product, Category } from '@/types';

export function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get<Category[]>('/products/categories/all'),
          api.get<string[]>('/products/brands'),
        ]);
        setCategories(catRes.data || []);
        setBrands(brandRes.data || []);
      } catch {
        // API may be offline
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams(searchParams.toString());
        if (!params.has('limit')) params.set('limit', '12');
        const res = await api.get<Product[]>(`/products?${params.toString()}`);
        setProducts(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`/shop?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const search = searchParams.get('search');

  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
      <div className="lg:w-64 shrink-0">
        <ProductFilters brands={brands} categories={categories} />
      </div>

      <div className="flex-1">
        {search && (
          <p className="mb-6 text-sm text-charcoal/60">
            Showing results for &ldquo;<span className="text-charcoal font-medium">{search}</span>&rdquo;
            {meta.total > 0 && ` (${meta.total} products)`}
          </p>
        )}

        {isLoading ? (
          <ProductGridSkeleton />
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="text-center py-20">
            <p className="text-charcoal/50 text-lg">No products found</p>
            <p className="text-charcoal/40 text-sm mt-2">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>
    </div>
  );
}
