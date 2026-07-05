import { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopContent } from './ShopContent';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse our curated collection of premium lifestyle essentials.',
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs items={[{ label: 'Shop' }]} />
      <div className="mb-8">
        <h1 className="font-serif text-3xl lg:text-4xl text-charcoal">Shop All</h1>
        <p className="mt-2 text-charcoal/60">Discover our full collection of premium essentials</p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ShopContent />
      </Suspense>
    </div>
  );
}
