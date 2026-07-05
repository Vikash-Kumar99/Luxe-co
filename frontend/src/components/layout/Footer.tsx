import Link from 'next/link';
import { Share2, Mail, Globe } from 'lucide-react';

const footerLinks = {
  shop: [
    { label: 'All Products', href: '/shop' },
    { label: 'Featured', href: '/shop?featured=true' },
    { label: 'Categories', href: '/categories' },
    { label: 'New Arrivals', href: '/shop?sort=newest' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Careers', href: '/about#careers' },
    { label: 'Sustainability', href: '/about#sustainability' },
  ],
  support: [
    { label: 'Shipping & Returns', href: '/shipping' },
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Track Order', href: '/dashboard/orders' },
  ],
};

export function Footer() {
  return (
    <footer className="bg-charcoal text-cream/80" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 py-16 md:grid-cols-4 lg:gap-12">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="font-serif text-2xl text-cream">
              Luxe <span className="text-accent">&</span> Co
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-cream/60">
              Curated essentials for the modern lifestyle. Quality craftsmanship, timeless design.
            </p>
            <div className="mt-6 flex gap-4">
              <a href="#" aria-label="Social media" className="text-cream/50 hover:text-accent transition-colors">
                <Share2 className="h-5 w-5" />
              </a>
              <a href="#" aria-label="Email" className="text-cream/50 hover:text-accent transition-colors">
                <Mail className="h-5 w-5" />
              </a>
              <a href="#" aria-label="Website" className="text-cream/50 hover:text-accent transition-colors">
                <Globe className="h-5 w-5" />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-cream mb-4">
                {title}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-cream/60 hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-cream/10 py-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-cream/40">
            &copy; {new Date().getFullYear()} Luxe & Co. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-cream/40">
            <Link href="/privacy" className="hover:text-cream/60 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-cream/60 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
