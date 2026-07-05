import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const pillars = [
  {
    title: 'Authentic Quality',
    desc: 'Every piece is sourced from trusted makers and verified premium brands.',
  },
  {
    title: 'Fair Partnerships',
    desc: 'We work directly with artisans and suppliers who share our values.',
  },
  {
    title: 'Sustainable Choices',
    desc: 'Natural materials and responsible production across our collections.',
  },
  {
    title: 'Packaged Luxury',
    desc: 'Premium packaging and careful delivery to your doorstep.',
  },
];

export function BrandLegacy() {
  return (
    <section className="py-20 lg:py-28 bg-charcoal text-cream overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative aspect-[4/5] rounded-sm overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800&q=80"
              alt="Craftsmanship at Luxe & Co"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-light mb-4">
              Our Legacy
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl leading-tight">
              Preserving Craft, Elevating Everyday Living
            </h2>
            <p className="mt-6 text-cream/70 leading-relaxed">
              Luxe &amp; Co bridges timeless craftsmanship with modern design. Every purchase
              supports quality makers and brings enduring pieces into your wardrobe and home.
            </p>
            <div className="grid grid-cols-3 gap-6 mt-10">
              {[
                { value: '16+', label: 'Products' },
                { value: '6', label: 'Categories' },
                { value: '12+', label: 'Brands' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-serif text-2xl lg:text-3xl text-cream">{s.value}</p>
                  <p className="text-xs uppercase tracking-widest text-cream/40 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 mt-10 text-sm font-medium uppercase tracking-wider text-accent-light hover:text-cream transition-colors"
            >
              Our Story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-20 pt-16 border-t border-cream/10">
          {pillars.map((p) => (
            <div key={p.title}>
              <h3 className="font-medium text-cream mb-2">{p.title}</h3>
              <p className="text-sm text-cream/60 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
