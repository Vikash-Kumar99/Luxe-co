'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { X } from 'lucide-react';

interface ProductFiltersProps {
  brands: string[];
  categories: { _id: string; name: string; slug: string }[];
}

export function ProductFilters({ brands, categories }: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page');
      router.push(`/shop?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = () => router.push('/shop');

  const hasFilters =
    searchParams.has('category') ||
    searchParams.has('brand') ||
    searchParams.has('minPrice') ||
    searchParams.has('maxPrice') ||
    searchParams.has('sort');

  return (
    <aside className="space-y-6" aria-label="Product filters">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-charcoal">Filters</h2>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-accent hover:text-accent/80"
          >
            <X className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>

      <Select
        label="Category"
        id="category-filter"
        value={searchParams.get('category') || ''}
        onChange={(e) => updateFilter('category', e.target.value)}
        options={[
          { value: '', label: 'All Categories' },
          ...categories.map((c) => ({ value: c._id, label: c.name })),
        ]}
      />

      <Select
        label="Brand"
        id="brand-filter"
        value={searchParams.get('brand') || ''}
        onChange={(e) => updateFilter('brand', e.target.value)}
        options={[
          { value: '', label: 'All Brands' },
          ...brands.map((b) => ({ value: b, label: b })),
        ]}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Min Price"
          id="min-price"
          type="number"
          placeholder="0"
          defaultValue={searchParams.get('minPrice') || ''}
          onBlur={(e) => updateFilter('minPrice', e.target.value)}
        />
        <Input
          label="Max Price"
          id="max-price"
          type="number"
          placeholder="1000"
          defaultValue={searchParams.get('maxPrice') || ''}
          onBlur={(e) => updateFilter('maxPrice', e.target.value)}
        />
      </div>

      <Select
        label="Sort By"
        id="sort-filter"
        value={searchParams.get('sort') || ''}
        onChange={(e) => updateFilter('sort', e.target.value)}
        options={[
          { value: '', label: 'Default' },
          { value: 'newest', label: 'Newest' },
          { value: 'price-asc', label: 'Price: Low to High' },
          { value: 'price-desc', label: 'Price: High to Low' },
          { value: 'rating', label: 'Highest Rated' },
          { value: 'name', label: 'Name A-Z' },
        ]}
      />

      <Button variant="outline" className="w-full lg:hidden" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        View Results
      </Button>
    </aside>
  );
}
