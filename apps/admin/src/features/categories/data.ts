import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/lib/api';
import type { CategoryFormValues } from './category-form-schema';
import { categorySchema, imageSchema } from './schemas';

const categoryListSchema = z.array(categorySchema);
const uploadedImageSchema = imageSchema.extend({
  alt: z.string().trim().min(1),
});

export const pendingCategoryId = 'pending-category';

export const maxImageSize = 10 * 1024 * 1024;
export const imageSizeError =
  'Файл слишком большой. Максимальный размер — 10 Мб.';

export type CategoryImageDraft = {
  file: File;
  alt: string;
};

export const categoriesQuery = queryOptions({
  queryKey: ['categories'],
  meta: { errorTitle: 'Не удалось загрузить категории' },
  queryFn: async ({ signal }) =>
    categoryListSchema.parse(await api('/admin/categories', { signal })),
});

export function categoryQuery(id: string) {
  return queryOptions({
    queryKey: [...categoriesQuery.queryKey, id],
    meta: { errorTitle: 'Не удалось загрузить категорию' },
    queryFn: async ({ signal }) =>
      categorySchema.parse(await api(`/admin/categories/${id}`, { signal })),
  });
}

export async function uploadCategoryImage({ file, alt }: CategoryImageDraft) {
  const body = new FormData();
  body.append('file', file);
  body.append('alt', alt);
  return uploadedImageSchema.parse(
    await api('/admin/media', { method: 'POST', body })
  );
}

export function updateCategoryImageAlt(id: string, alt: string) {
  return api(`/admin/media/${id}`, { method: 'PATCH', body: { alt } });
}

export function deleteCategoryImage(id: string, categoryId?: string) {
  return api(`/admin/media/${id}`, {
    method: 'DELETE',
    query: { category_id: categoryId },
  });
}

export function reorderCategories(ids: string[]) {
  return api('/admin/categories/order', {
    method: 'PUT',
    body: { ids },
  });
}

export function deleteCategory(id: string) {
  return api(`/admin/categories/${id}`, { method: 'DELETE' });
}

export async function saveCategory(
  id: string | undefined,
  values: CategoryFormValues
) {
  const body = {
    title: values.title,
    slug: values.slug,
    description: values.description,
    is_published: values.is_published,
    mediaIds: values.images.map((image) => image.id),
  };
  return categorySchema.parse(
    await api(
      id === undefined ? '/admin/categories' : `/admin/categories/${id}`,
      {
        method: id === undefined ? 'POST' : 'PATCH',
        body,
      }
    )
  );
}
