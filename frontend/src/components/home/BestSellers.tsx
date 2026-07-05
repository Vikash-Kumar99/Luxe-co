import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice, FALLBACK_PRODUCT_IMAGE } from '@/lib/utils';

interface BestSellersProps {
  products: Product[];
}

export function BestSellers({ products }: BestSellersProps) {
  if (products.length === 0) return null;

  const ranks = ['#1 Best Seller', '#2', '#3'];

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent mb-3">
              Trending Now
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl text-charcoal">Best Sellers</h2>
            <p className="mt-3 text-charcoal/60">Our most loved pieces this season.</p>
          </div>
          <Link
            href="/shop?sort=rating"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80"
          >
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {products.slice(0, 3).map((product, i) => (
            <Link
              key={product._id}
              href={`/products/${product.slug}`}
              className="group flex gap-4 p-5 bg-white border border-charcoal/5 rounded-sm hover:border-accent/30 hover:shadow-md transition-all duration-300"
            >
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-sm bg-warm-gray">
                <Image
                  src={product.images[0] || FALLBACK_PRODUCT_IMAGE}
                  alt={product.name}
                  fill
                  sizes="96px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-accent">
                    {ranks[i]}
                  </span>
                  <p className="text-xs text-charcoal/40 mt-1">
                    {product.reviewCount * 4 + 50} sold
                  </p>
                  <h3 className="font-medium text-charcoal mt-2 line-clamp-2 group-hover:text-accent transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-charcoal/50 mt-1">by {product.brand}</p>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-semibold text-charcoal">{formatPrice(product.price)}</span>
                  <span className="text-xs font-medium uppercase tracking-wider text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                    Shop →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
