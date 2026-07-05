'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageLoader } from '@/components/ui/PageLoader';
import { useState } from 'react';

export default function CartPage() {
  const { isAuthenticated } = useAuthStore();
  const { cart, isLoading, fetchCart, updateItem, removeItem, applyCoupon, removeCoupon } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <ShoppingBag className="h-12 w-12 text-charcoal/20 mx-auto mb-4" />
        <h1 className="font-serif text-2xl text-charcoal mb-2">Your cart is waiting</h1>
        <p className="text-charcoal/60 mb-6">Sign in to view your cart and checkout</p>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) return <PageLoader />;

  const subtotal = cart?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;
  let discount = 0;
  if (cart?.coupon) {
    const coupon = cart.coupon;
    if (coupon.type === 'percentage') {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = coupon.value;
    }
  }

  const handleApplyCoupon = async () => {
    setCouponError('');
    setIsApplyingCoupon(true);
    try {
      await applyCoupon(couponCode);
      setCouponCode('');
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs items={[{ label: 'Cart' }]} />
      <h1 className="font-serif text-3xl text-charcoal mb-8">Shopping Cart</h1>

      {!cart || cart.items.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="h-12 w-12 text-charcoal/20 mx-auto mb-4" />
          <p className="text-charcoal/60 mb-6">Your cart is empty</p>
          <Link href="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div key={item._id} className="flex gap-4 p-4 bg-white rounded-sm border border-charcoal/5">
                <Link href={`/products/${item.product.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-warm-gray">
                  <Image
                    src={item.product.images[0]}
                    alt={item.product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product.slug}`} className="text-sm font-medium text-charcoal hover:text-accent line-clamp-1">
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-charcoal/50 mt-0.5">{item.product.brand}</p>
                  <p className="text-sm font-semibold text-charcoal mt-2">{formatPrice(item.price)}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => removeItem(item._id)} className="text-charcoal/30 hover:text-red-500 transition-colors" aria-label="Remove item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateItem(item._id, item.quantity - 1)} className="p-1 border border-charcoal/15 rounded-sm" aria-label="Decrease">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateItem(item._id, item.quantity + 1)} className="p-1 border border-charcoal/15 rounded-sm" aria-label="Increase">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-sm border border-charcoal/5 sticky top-24">
              <h2 className="font-serif text-xl text-charcoal mb-6">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-charcoal/60">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({cart.coupon?.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/60">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="border-t border-charcoal/10 pt-3 flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(subtotal - discount)}</span>
                </div>
              </div>

              {!cart.coupon ? (
                <div className="mt-6">
                  <div className="flex gap-2">
                    <Input
                      id="coupon"
                      placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      error={couponError}
                    />
                    <Button variant="outline" onClick={handleApplyCoupon} isLoading={isApplyingCoupon} className="shrink-0">
                      Apply
                    </Button>
                  </div>
                </div>
              ) : (
                <button onClick={removeCoupon} className="mt-4 text-xs text-accent hover:underline">
                  Remove coupon
                </button>
              )}

              <Link href="/checkout" className="block mt-6">
                <Button size="lg" className="w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <Link href="/shop" className="block text-center text-sm text-charcoal/50 hover:text-accent mt-4 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
