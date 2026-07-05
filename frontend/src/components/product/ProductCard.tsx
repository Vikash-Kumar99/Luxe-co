'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '@/types';
import { formatPrice, calculateDiscount, cn, FALLBACK_PRODUCT_IMAGE } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useState, useEffect } from 'react';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  showCategoryBadge?: boolean;
  showNewBadge?: boolean;
}

export function ProductCard({ product, priority = false, showCategoryBadge = false, showNewBadge = false }: ProductCardProps) {
  const { isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const { isInWishlist, toggle } = useWishlistStore();
  const [isAdding, setIsAdding] = useState(false);
  const [imgSrc, setImgSrc] = useState(product.images[0] || FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    setImgSrc(product.images[0] || FALLBACK_PRODUCT_IMAGE);
  }, [product._id, product.images]);
  const discount = calculateDiscount(product.price, product.compareAtPrice);
  const inWishlist = isInWishlist(product._id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    setIsAdding(true);
    try {
      await addItem(product._id);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    await toggle(product._id);
  };

  const categoryName =
    typeof product.category === 'object' && product.category !== null
      ? product.category.name
      : undefined;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
      className="group"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-warm-gray">
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            priority={priority}
            onError={() => setImgSrc(FALLBACK_PRODUCT_IMAGE)}
          />
          {showNewBadge && (
            <span className="absolute top-3 left-3 bg-charcoal text-cream text-[10px] font-bold uppercase tracking-widest px-2 py-1">
              New
            </span>
          )}
          {discount > 0 && !showNewBadge && (
            <span className="absolute top-3 left-3 bg-accent text-white text-xs font-semibold px-2 py-1 rounded-sm">
              -{discount}%
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-3 right-3 bg-charcoal/80 text-white text-xs font-medium px-2 py-1 rounded-sm">
              Sold Out
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 flex gap-2 p-3 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || isAdding}
              className="flex-1 flex items-center justify-center gap-1.5 bg-white/95 backdrop-blur-sm py-2.5 text-xs font-medium uppercase tracking-wider text-charcoal hover:bg-white transition-colors disabled:opacity-50"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {isAdding ? 'Adding...' : 'Add to Cart'}
            </button>
            <button
              onClick={handleWishlist}
              className={cn(
                'p-2.5 bg-white/95 backdrop-blur-sm hover:bg-white transition-colors',
                inWishlist && 'text-accent'
              )}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={cn('h-4 w-4', inWishlist && 'fill-current')} />
            </button>
          </div>
        </div>
        <div className="mt-4 space-y-1">
          {showCategoryBadge && categoryName && (
            <p className="text-[10px] font-bold uppercase tracking-widest text-accent">{categoryName}</p>
          )}
          {!showCategoryBadge && (
            <p className="text-xs text-charcoal/50 uppercase tracking-wider">{product.brand}</p>
          )}
          <h3 className="text-sm font-medium text-charcoal group-hover:text-accent transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-charcoal">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-sm text-charcoal/40 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.rating > 0 && (
            <div className="flex items-center gap-1 text-xs text-charcoal/50">
              <span className="text-accent">★</span>
              <span>{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
