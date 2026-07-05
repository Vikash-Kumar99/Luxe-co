'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageLoader } from '@/components/ui/PageLoader';
import { ShippingRate, Order } from '@/types';
import { CheckCircle, CreditCard, Truck } from 'lucide-react';
import Link from 'next/link';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().min(4, 'ZIP code is required'),
  country: z.string().min(2, 'Country is required'),
  phone: z.string().min(10, 'Phone number is required'),
  shippingMethod: z.string().min(1, 'Select a shipping method'),
  paymentMethod: z.string().min(1, 'Select a payment method'),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { cart, fetchCart } = useCartStore();
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [orderComplete, setOrderComplete] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const defaultAddress = user?.addresses?.find((a) => a.isDefault);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      street: defaultAddress?.street || '',
      city: defaultAddress?.city || '',
      state: defaultAddress?.state || '',
      zipCode: defaultAddress?.zipCode || '',
      country: defaultAddress?.country || 'United States',
      phone: user?.phone || '',
      shippingMethod: 'standard',
      paymentMethod: 'card',
    },
  });

  const shippingMethod = watch('shippingMethod');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout');
      return;
    }
    fetchCart();
    api.get<ShippingRate[]>('/orders/shipping-rates').then((res) => {
      setShippingRates(res.data || []);
    });
  }, [isAuthenticated, fetchCart, router]);

  if (!isAuthenticated || !cart) return <PageLoader />;

  if (cart.items.length === 0 && !orderComplete) {
    router.push('/cart');
    return null;
  }

  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  if (cart.coupon) {
    const c = cart.coupon;
    discount = c.type === 'percentage'
      ? Math.min((subtotal * c.value) / 100, c.maxDiscount || Infinity)
      : c.value;
  }
  const shippingCost = shippingRates.find((r) => r.id === shippingMethod)?.price || 5.99;
  const taxable = subtotal - discount;
  const tax = Math.round(taxable * 0.08 * 100) / 100;
  const total = Math.round((taxable + shippingCost + tax) * 100) / 100;

  const onSubmit = async (data: CheckoutForm) => {
    setError('');
    try {
      const res = await api.post<Order>('/orders', {
        shippingAddress: {
          fullName: data.fullName,
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          country: data.country,
          phone: data.phone,
        },
        paymentMethod: data.paymentMethod,
        shippingMethod: data.shippingMethod,
        notes: data.notes,
      });
      setOrderComplete(res.data!);
      await fetchCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    }
  };

  if (orderComplete) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
        <h1 className="font-serif text-3xl text-charcoal mb-2">Order Confirmed!</h1>
        <p className="text-charcoal/60 mb-2">Thank you for your purchase</p>
        <p className="text-sm text-charcoal/50 mb-8">
          Order #{orderComplete.orderNumber} · {formatPrice(orderComplete.total)}
        </p>
        <div className="flex gap-4 justify-center">
          <Link href={`/dashboard/orders/${orderComplete._id}`}>
            <Button variant="outline">View Order</Button>
          </Link>
          <Link href="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs items={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="font-serif text-3xl text-charcoal mb-8">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping */}
          <section className="bg-white p-6 rounded-sm border border-charcoal/5">
            <div className="flex items-center gap-2 mb-6">
              <Truck className="h-5 w-5 text-accent" />
              <h2 className="font-serif text-xl text-charcoal">Shipping Address</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Input label="Full Name" id="fullName" error={errors.fullName?.message} {...register('fullName')} />
              </div>
              <div className="sm:col-span-2">
                <Input label="Street Address" id="street" error={errors.street?.message} {...register('street')} />
              </div>
              <Input label="City" id="city" error={errors.city?.message} {...register('city')} />
              <Input label="State" id="state" error={errors.state?.message} {...register('state')} />
              <Input label="ZIP Code" id="zipCode" error={errors.zipCode?.message} {...register('zipCode')} />
              <Input label="Country" id="country" error={errors.country?.message} {...register('country')} />
              <div className="sm:col-span-2">
                <Input label="Phone" id="phone" type="tel" error={errors.phone?.message} {...register('phone')} />
              </div>
            </div>
          </section>

          {/* Shipping Method */}
          <section className="bg-white p-6 rounded-sm border border-charcoal/5">
            <h2 className="font-serif text-xl text-charcoal mb-4">Shipping Method</h2>
            <div className="space-y-3">
              {shippingRates.map((rate) => (
                <label key={rate.id} className="flex items-center justify-between p-4 border border-charcoal/10 rounded-sm cursor-pointer hover:border-accent/30 transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                  <div className="flex items-center gap-3">
                    <input type="radio" value={rate.id} {...register('shippingMethod')} className="accent-accent" />
                    <div>
                      <p className="text-sm font-medium text-charcoal">{rate.name}</p>
                      <p className="text-xs text-charcoal/50">{rate.days}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(rate.price)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white p-6 rounded-sm border border-charcoal/5">
            <div className="flex items-center gap-2 mb-6">
              <CreditCard className="h-5 w-5 text-accent" />
              <h2 className="font-serif text-xl text-charcoal">Payment</h2>
            </div>
            <div className="space-y-3">
              {[
                { value: 'card', label: 'Credit / Debit Card (Demo)', desc: 'Simulated payment — no real charge' },
                { value: 'paypal', label: 'PayPal (Demo)', desc: 'Simulated PayPal checkout' },
                { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
              ].map((method) => (
                <label key={method.value} className="flex items-start gap-3 p-4 border border-charcoal/10 rounded-sm cursor-pointer hover:border-accent/30 has-[:checked]:border-accent has-[:checked]:bg-accent/5">
                  <input type="radio" value={method.value} {...register('paymentMethod')} className="accent-accent mt-1" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">{method.label}</p>
                    <p className="text-xs text-charcoal/50">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <Textarea label="Order Notes (optional)" id="notes" {...register('notes')} />
        </div>

        {/* Summary */}
        <div>
          <div className="bg-white p-6 rounded-sm border border-charcoal/5 sticky top-24">
            <h2 className="font-serif text-xl text-charcoal mb-6">Order Summary</h2>
            <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
              {cart.items.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-charcoal/70 line-clamp-1 flex-1 mr-2">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm border-t border-charcoal/10 pt-4">
              <div className="flex justify-between"><span className="text-charcoal/60">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-charcoal/60">Shipping</span><span>{formatPrice(shippingCost)}</span></div>
              <div className="flex justify-between"><span className="text-charcoal/60">Tax</span><span>{formatPrice(tax)}</span></div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-charcoal/10">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
            </div>
            {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
            <Button type="submit" size="lg" className="w-full mt-6" isLoading={isSubmitting}>
              Place Order · {formatPrice(total)}
            </Button>
            <p className="text-xs text-charcoal/40 text-center mt-3">
              Demo checkout — no real payment will be processed
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
