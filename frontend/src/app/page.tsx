import Link from 'next/link';
import Image from 'next/image';
import { ProductCard } from '@/components/product/ProductCard';
import { HeroSection } from '@/components/home/HeroSection';
import { TrustBadges } from '@/components/home/TrustBadges';
import { SectionHeader } from '@/components/home/SectionHeader';
import { BestSellers } from '@/components/home/BestSellers';
import { BrandLegacy } from '@/components/home/BrandLegacy';
import { Testimonials } from '@/components/home/Testimonials';
import { NewArrivalsBanner, Newsletter } from '@/components/home/Newsletter';
import { Product, Category } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchProducts(params: string): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/products?${params}`, { next: { revalidate: 60 } });
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/products/categories/all`, { next: { revalidate: 300 } });
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, bestSellers, newArrivals, categories] = await Promise.all([
    fetchProducts('featured=true&limit=4'),
    fetchProducts('sort=rating&limit=3'),
    fetchProducts('sort=newest&limit=4'),
    getCategories(),
  ]);

  return (
    <>
      <HeroSection />
      <TrustBadges />

      {/* Featured Collections — benam-style Editor's Picks */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Editor's Picks"
            title="Featured Collections"
            description="Selected masterpieces that embody our commitment to quality and timeless design."
            href="/shop?featured=true"
            linkLabel="View All"
          />
          {featured.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {featured.map((product, i) => (
                <ProductCard key={product._id} product={product} priority={i < 2} showCategoryBadge />
              ))}
            </div>
          ) : (
            <p className="text-center text-charcoal/50 py-12">
              Start the backend server to see products.
            </p>
          )}
        </div>
      </section>

      <BestSellers products={bestSellers} />

      {/* Categories */}
      <section className="py-20 lg:py-28 bg-warm-gray">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Browse"
            title="Shop by Category"
            description="Explore our carefully curated collections."
            href="/categories"
            linkLabel="All Categories"
            align="center"
          />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/shop?category=${cat._id}`}
                className="group relative aspect-[16/10] lg:aspect-[3/2] overflow-hidden rounded-sm"
              >
                {cat.image && (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 lg:p-6">
                  <h3 className="font-serif text-xl text-cream">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-cream/60 text-sm mt-1 line-clamp-1">{cat.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BrandLegacy />

      {/* New Arrivals grid */}
      {newArrivals.length > 0 && (
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Just In"
              title="New Arrivals"
              description="Fresh pieces added to our collection this season."
              href="/shop?sort=newest"
            />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} showCategoryBadge showNewBadge />
              ))}
            </div>
          </div>
        </section>
      )}

      <NewArrivalsBanner />
      <Testimonials />
      <Newsletter />
    </>
  );
}
