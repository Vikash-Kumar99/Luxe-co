import Link from 'next/link';

export function AnnouncementBar() {
  return (
    <div className="bg-charcoal text-cream text-center text-xs sm:text-sm py-2.5 px-4 tracking-wide">
      <span className="text-accent-light font-medium">Free shipping</span>
      <span className="text-cream/50 mx-2">·</span>
      <span className="text-cream/80">on orders over $150</span>
      <span className="hidden sm:inline text-cream/50 mx-2">·</span>
      <Link href="/shop?sort=newest" className="hidden sm:inline text-cream/80 hover:text-accent-light transition-colors">
        Shop new arrivals →
      </Link>
    </div>
  );
}
