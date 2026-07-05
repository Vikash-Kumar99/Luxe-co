import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export function NewArrivalsBanner() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <Image
        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80"
        alt="New arrivals"
        fill
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-charcoal/55" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-light mb-4">
          New This Season
        </p>
        <h2 className="font-serif text-3xl lg:text-4xl text-cream max-w-2xl mx-auto">
          Fresh Arrivals in Apparel, Accessories &amp; Home
        </h2>
        <p className="mt-4 text-cream/70 max-w-xl mx-auto leading-relaxed">
          Discover the latest additions to our collection — refined essentials for the modern wardrobe and home.
        </p>
        <Link
          href="/shop?sort=newest"
          className="inline-flex items-center gap-2 mt-8 bg-accent text-white px-8 py-3.5 text-sm font-medium uppercase tracking-wider hover:bg-accent-dark transition-colors rounded-sm"
        >
          Shop New Arrivals <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

export function Newsletter() {
  return (
    <section className="py-20 lg:py-24 bg-white border-t border-charcoal/5">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <h2 className="font-serif text-3xl text-charcoal">Join the Collective</h2>
        <p className="mt-4 text-charcoal/60 leading-relaxed">
          Stay connected with Luxe &amp; Co. Receive exclusive previews of new arrivals,
          style inspiration, and member-only offers.
        </p>
        <form className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 rounded-sm border border-charcoal/15 px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            aria-label="Email address"
          />
          <button
            type="submit"
            className="bg-charcoal text-cream px-6 py-3 text-sm font-medium uppercase tracking-wider hover:bg-charcoal/90 transition-colors rounded-sm shrink-0"
          >
            Subscribe
          </button>
        </form>
        <p className="mt-4 text-xs text-charcoal/40">
          By subscribing, you agree to our{' '}
          <Link href="/privacy" className="underline hover:text-charcoal/60">Privacy Policy</Link>
          {' '}and{' '}
          <Link href="/terms" className="underline hover:text-charcoal/60">Terms</Link>.
        </p>
      </div>
    </section>
  );
}
