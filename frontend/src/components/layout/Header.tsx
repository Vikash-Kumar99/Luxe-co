'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Search, ShoppingBag, Heart, User, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/shop', label: 'Shop' },
  { href: '/shop?featured=true', label: 'Featured' },
  { href: '/categories', label: 'Collections' },
  { href: '/about', label: 'Our Story' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isAuthenticated } = useAuthStore();
  const { itemCount, fetchCart } = useCartStore();
  const pathname = usePathname();

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-cream/98 backdrop-blur-md border-b border-charcoal/5 shadow-sm shadow-charcoal/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between lg:h-20">
          <button
            className="lg:hidden p-2 -ml-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="font-serif text-xl lg:text-2xl tracking-tight text-charcoal">
            Luxe <span className="text-accent">&</span> Co
          </Link>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium tracking-wide uppercase transition-colors hover:text-accent',
                  pathname === link.href ? 'text-accent' : 'text-charcoal/70'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-charcoal/70 hover:text-charcoal transition-colors"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {isAuthenticated && (
              <Link
                href="/wishlist"
                className="p-2 text-charcoal/70 hover:text-charcoal transition-colors hidden sm:block"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
              </Link>
            )}

            <Link
              href="/cart"
              className="relative p-2 text-charcoal/70 hover:text-charcoal transition-colors"
              aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ''}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            <Link
              href={isAuthenticated ? (user?.role === 'admin' ? '/admin' : '/dashboard') : '/login'}
              className="p-2 text-charcoal/70 hover:text-charcoal transition-colors"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {isSearchOpen && (
          <form onSubmit={handleSearch} className="pb-4 animate-fade-in">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-sm border border-charcoal/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                autoFocus
                aria-label="Search products"
              />
            </div>
          </form>
        )}
      </div>

      {isMenuOpen && (
        <nav className="lg:hidden border-t border-charcoal/5 bg-cream animate-slide-down" aria-label="Mobile navigation">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-3 text-sm font-medium tracking-wide uppercase text-charcoal/70 hover:text-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <>
                <Link href="/wishlist" className="block py-3 text-sm font-medium text-charcoal/70" onClick={() => setIsMenuOpen(false)}>
                  Wishlist
                </Link>
                <Link href="/dashboard" className="block py-3 text-sm font-medium text-charcoal/70" onClick={() => setIsMenuOpen(false)}>
                  My Account
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
