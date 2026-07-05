'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { ProductCard } from '@/components/product/ProductCard';
import { PageLoader } from '@/components/ui/PageLoader';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PublicWishlistPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { items, fetchWishlist, isLoading } = useWishlistStore();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login?redirect=/wishlist');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) fetchWishlist();
  }, [isAuthenticated, fetchWishlist]);

  if (authLoading || isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <h1 className="font-serif text-3xl text-charcoal mb-8">Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="h-12 w-12 text-charcoal/20 mx-auto mb-4" />
          <p className="text-charcoal/50 mb-4">Save items you love for later</p>
          <Link href="/shop"><Button>Browse Products</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
