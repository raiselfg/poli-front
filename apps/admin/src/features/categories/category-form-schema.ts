import { z } from 'zod';
import { imageSchema } from './schemas';

export const imageAltSchema = z
  .string()
  .trim()
  .min(1, 'Введите описание изображения')
  .max(200, 'Не более 200 символов');

export const categoryFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Введите название')
    .max(160, 'Не более 160 символов'),
  slug: z
    .string()
    .min(1, 'Введите slug')
    .max(120, 'Не более 120 символов')
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      'Используйте строчные латинские буквы, цифры и дефисы'
    ),
  description: z.string(),
  is_published: z.boolean(),
  images: z.array(
    imageSchema.extend({
      alt: imageAltSchema,
    })
  ),
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
