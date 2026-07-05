'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Category } from '@/types';

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  shortDescription: z.string().optional(),
  price: z.number().min(0),
  compareAtPrice: z.number().optional(),
  category: z.string().min(1),
  brand: z.string().min(1),
  sku: z.string().min(1),
  stock: z.number().min(0),
  images: z.string().min(1, 'At least one image URL required'),
  isFeatured: z.boolean().optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  categories: Category[];
  defaultValues?: Partial<ProductFormValues>;
  submitLabel: string;
  onSubmit: (data: ProductFormValues) => Promise<void>;
  error?: string;
}

export function ProductForm({
  categories,
  defaultValues,
  submitLabel,
  onSubmit,
  error,
}: ProductFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { stock: 0, isFeatured: false, ...defaultValues },
  });

  useEffect(() => {
    if (defaultValues) reset({ stock: 0, isFeatured: false, ...defaultValues });
  }, [defaultValues, reset]);

  return (
    <>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-sm border border-charcoal/5 space-y-4"
      >
        <Input label="Name" id="name" error={errors.name?.message} {...register('name')} />
        <Textarea label="Description" id="description" error={errors.description?.message} {...register('description')} />
        <Input label="Short Description" id="shortDescription" {...register('shortDescription')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Price" id="price" type="number" step="0.01" error={errors.price?.message} {...register('price', { valueAsNumber: true })} />
          <Input label="Compare At Price" id="compareAtPrice" type="number" step="0.01" {...register('compareAtPrice', { valueAsNumber: true })} />
        </div>
        <Select
          label="Category"
          id="category"
          error={errors.category?.message}
          options={[{ value: '', label: 'Select...' }, ...categories.map((c) => ({ value: c._id, label: c.name }))]}
          {...register('category')}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Brand" id="brand" error={errors.brand?.message} {...register('brand')} />
          <Input label="SKU" id="sku" error={errors.sku?.message} {...register('sku')} />
        </div>
        <Input label="Stock" id="stock" type="number" error={errors.stock?.message} {...register('stock', { valueAsNumber: true })} />
        <Input label="Image URLs (comma-separated)" id="images" error={errors.images?.message} {...register('images')} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('isFeatured')} className="accent-accent" />
          Featured product
        </label>
        <div className="flex gap-3 pt-4">
          <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </>
  );
}
