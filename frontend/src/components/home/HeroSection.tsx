import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const stats = [
  { value: '16+', label: 'Curated Pieces' },
  { value: '6', label: 'Collections' },
  { value: '12+', label: 'Premium Brands' },
];

export function HeroSection() {
  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-charcoal">
      <Image
        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80"
        alt="Luxe & Co premium collection"
        fill
        priority
        className="object-cover opacity-50"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/80 to-charcoal/30" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-20 lg:py-28">
        <div className="max-w-2xl animate-slide-up">
          <p className="inline-block text-accent-light text-xs font-semibold uppercase tracking-[0.3em] mb-6 border border-accent/30 px-4 py-1.5 rounded-full">
            Handcrafted Excellence
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] text-cream leading-[1.1]">
            Discover Premium Fashion, Accessories &amp; Home Essentials
          </h1>
          <p className="mt-6 text-cream/70 text-lg leading-relaxed max-w-xl">
            Timeless design meets exceptional craftsmanship. Each piece is selected for
            quality materials, refined silhouettes, and lasting value.
          </p>

          <div className="mt-10 flex flex-wrap gap-8 sm:gap-12">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-3xl sm:text-4xl text-cream">{s.value}</p>
                <p className="text-xs uppercase tracking-widest text-cream/50 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-accent text-white px-8 py-3.5 text-sm font-medium uppercase tracking-wider hover:bg-accent-dark transition-colors rounded-sm"
            >
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 border border-cream/25 text-cream px-8 py-3.5 text-sm font-medium uppercase tracking-wider hover:bg-cream/10 transition-colors rounded-sm"
            >
              Explore Collections
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
