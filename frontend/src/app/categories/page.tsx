import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Category } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse our product categories — apparel, accessories, footwear, and home essentials.',
};

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/products/categories/all`, { next: { revalidate: 300 } });
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <h1 className="font-serif text-3xl lg:text-4xl text-charcoal mb-2">Categories</h1>
      <p className="text-charcoal/60 mb-12">Explore our curated collections</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link key={cat._id} href={`/shop?category=${cat._id}`} className="group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-warm-gray">
              {cat.image && (
                <Image src={cat.image} alt={cat.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
              <div className="absolute bottom-0 p-6">
                <h2 className="font-serif text-xl text-cream">{cat.name}</h2>
                {cat.description && <p className="text-cream/60 text-sm mt-1 line-clamp-2">{cat.description}</p>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
