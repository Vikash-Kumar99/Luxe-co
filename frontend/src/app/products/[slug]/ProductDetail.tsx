'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, Minus, Plus, Star, Truck, RefreshCw, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product, Review, Category } from '@/types';
import { formatPrice, calculateDiscount, cn, FALLBACK_PRODUCT_IMAGE } from '@/lib/utils';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { api } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  comment: z.string().min(10, 'Review must be at least 10 characters'),
});

type ReviewForm = z.infer<typeof reviewSchema>;

interface ProductDetailProps {
  product: Product;
  initialReviews: Review[];
}

export function ProductDetail({ product, initialReviews }: ProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState(initialReviews);
  const [isAdding, setIsAdding] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const { isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const { isInWishlist, toggle } = useWishlistStore();

  const getImageSrc = useCallback(
    (index: number) => {
      if (brokenImages[index]) return FALLBACK_PRODUCT_IMAGE;
      return product.images[index] || product.images[0] || FALLBACK_PRODUCT_IMAGE;
    },
    [brokenImages, product.images]
  );

  const handleImageError = (index: number) => {
    setBrokenImages((prev) => ({ ...prev, [index]: true }));
  };
  const discount = calculateDiscount(product.price, product.compareAtPrice);
  const inWishlist = isInWishlist(product._id);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5 },
  });

  const category = product.category as Category;
  const rating = watch('rating');

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    setIsAdding(true);
    try {
      await addItem(product._id, quantity);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    await toggle(product._id);
  };

  const onSubmitReview = async (data: ReviewForm) => {
    try {
      const res = await api.post<Review>('/reviews', {
        productId: product._id,
        ...data,
      });
      setReviews([res.data!, ...reviews]);
      setShowReviewForm(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit review');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: 'Shop', href: '/shop' },
          ...(category?.name ? [{ label: category.name, href: `/shop?category=${category._id}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-warm-gray">
            <Image
              src={getImageSrc(selectedImage)}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
              onError={() => handleImageError(selectedImage)}
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-accent text-white text-sm font-semibold px-3 py-1">
                -{discount}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={cn(
                    'relative h-20 w-16 shrink-0 overflow-hidden rounded-sm border-2 transition-colors',
                    selectedImage === i ? 'border-accent' : 'border-transparent'
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  <Image
                    src={getImageSrc(i)}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                    onError={() => handleImageError(i)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:py-8"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal/50">{product.brand}</p>
          <h1 className="font-serif text-3xl lg:text-4xl text-charcoal mt-2">{product.name}</h1>

          {product.rating > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn('h-4 w-4', i < Math.round(product.rating) ? 'text-accent fill-accent' : 'text-charcoal/20')}
                  />
                ))}
              </div>
              <span className="text-sm text-charcoal/60">
                {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>
          )}

          <div className="flex items-baseline gap-3 mt-6">
            <span className="text-2xl font-semibold text-charcoal">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-lg text-charcoal/40 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="mt-6 text-charcoal/70 leading-relaxed">{product.shortDescription || product.description}</p>

          {/* Quantity */}
          <div className="mt-8">
            <label className="text-sm font-medium text-charcoal mb-2 block">Quantity</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2 border border-charcoal/15 rounded-sm hover:bg-charcoal/5"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="p-2 border border-charcoal/15 rounded-sm hover:bg-charcoal/5"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock}
              >
                <Plus className="h-4 w-4" />
              </button>
              <span className="text-sm text-charcoal/50 ml-2">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            <Button
              onClick={handleAddToCart}
              isLoading={isAdding}
              disabled={product.stock === 0}
              size="lg"
              className="flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleWishlist}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={cn('h-4 w-4', inWishlist && 'fill-accent text-accent')} />
            </Button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-charcoal/10">
            {[
              { icon: Truck, text: 'Free shipping over $150' },
              { icon: RefreshCw, text: '30-day returns' },
              { icon: Shield, text: 'Secure checkout' },
            ].map((item) => (
              <div key={item.text} className="text-center">
                <item.icon className="h-5 w-5 text-accent mx-auto mb-2" />
                <p className="text-xs text-charcoal/60">{item.text}</p>
              </div>
            ))}
          </div>

          {/* Attributes */}
          {product.attributes.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-charcoal mb-4">Details</h3>
              <dl className="space-y-2">
                {product.attributes.map((attr) => (
                  <div key={attr.name} className="flex justify-between text-sm">
                    <dt className="text-charcoal/50">{attr.name}</dt>
                    <dd className="text-charcoal font-medium">{attr.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </motion.div>
      </div>

      {/* Description */}
      <section className="mt-16 lg:mt-24 border-t border-charcoal/10 pt-12">
        <h2 className="font-serif text-2xl text-charcoal mb-6">Description</h2>
        <p className="text-charcoal/70 leading-relaxed max-w-3xl">{product.description}</p>
      </section>

      {/* Reviews */}
      <section className="mt-16 border-t border-charcoal/10 pt-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-serif text-2xl text-charcoal">
            Reviews ({reviews.length})
          </h2>
          {isAuthenticated && (
            <Button variant="outline" size="sm" onClick={() => setShowReviewForm(!showReviewForm)}>
              Write a Review
            </Button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={handleSubmit(onSubmitReview)} className="mb-8 p-6 bg-warm-gray rounded-sm space-y-4">
            <div>
              <label className="text-sm font-medium text-charcoal mb-2 block">Rating</label>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setValue('rating', i + 1)}
                    aria-label={`Rate ${i + 1} stars`}
                  >
                    <Star className={cn('h-6 w-6', i < rating ? 'text-accent fill-accent' : 'text-charcoal/20')} />
                  </button>
                ))}
              </div>
            </div>
            <Input label="Title" id="review-title" error={errors.title?.message} {...register('title')} />
            <Textarea label="Review" id="review-comment" error={errors.comment?.message} {...register('comment')} />
            <Button type="submit" isLoading={isSubmitting}>Submit Review</Button>
          </form>
        )}

        <div className="space-y-6">
          {reviews.map((review) => (
            <article key={review._id} className="border-b border-charcoal/5 pb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center text-sm font-medium text-accent">
                  {review.user.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{review.user.name}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn('h-3 w-3', i < review.rating ? 'text-accent fill-accent' : 'text-charcoal/20')} />
                      ))}
                    </div>
                    {review.isVerified && (
                      <span className="text-xs text-green-600">Verified Purchase</span>
                    )}
                  </div>
                </div>
              </div>
              <h4 className="font-medium text-charcoal">{review.title}</h4>
              <p className="mt-1 text-sm text-charcoal/70">{review.comment}</p>
            </article>
          ))}
          {reviews.length === 0 && (
            <p className="text-charcoal/50 text-center py-8">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </section>
    </div>
  );
}
