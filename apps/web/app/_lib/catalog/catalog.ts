import { cacheLife, cacheTag } from 'next/cache';
import { api } from '@/lib/api';
import { categoriesSchema, type Category } from './catalog-schema';

export async function getCategories(): Promise<Category[]> {
  'use cache';

  cacheTag('catalog');
  cacheLife({ stale: 300, revalidate: 30, expire: 300 });

  const response = await api<Category[]>('/categories', {
    method: 'GET',
  });

  return categoriesSchema.parse(response);
}
