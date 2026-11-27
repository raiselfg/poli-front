import { z } from 'zod';

const uuid = z.uuid();
export const statusSchema = z.enum(['new', 'in_progress', 'completed']);
export type RequestStatus = z.infer<typeof statusSchema>;
const requestBase = {
  id: uuid,
  name: z.string(),
  phone: z.string(),
  comment: z.string().nullable(),
  status: statusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
};
export const requestSchema = z.object({ ...requestBase, hasFile: z.boolean() });
const requestFileSchema = z.object({
  id: uuid,
  originalName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  downloadUrl: z.string(),
});
export const requestDetailSchema = z
  .object({
    ...requestBase,
    file: requestFileSchema.nullable(),
    files: z.array(requestFileSchema).optional(),
  })
  .transform(({ file, files, ...request }) => ({
    ...request,
    files: files ?? (file ? [file] : []),
  }));

export type RequestFile = z.infer<typeof requestFileSchema>;

export const noteFileExtensions = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.docx',
  '.dwg',
  '.dxf',
];

export const requestNoteFormSchema = z.object({
  text: z.string().trim().min(1, 'Введите заметку'),
  files: z
    .array(z.file())
    .max(5, 'Можно прикрепить до 5 файлов')
    .refine(
      (files) =>
        files.every((file) => file.size > 0 && file.size <= 5 * 1024 * 1024),
      'Выберите непустые файлы размером до 5 МБ каждый'
    )
    .refine(
      (files) =>
        files.every((file) =>
          noteFileExtensions.some((extension) =>
            file.name.toLowerCase().endsWith(extension)
          )
        ),
      'Неподдерживаемый формат файла'
    ),
});
export type RequestNoteForm = z.infer<typeof requestNoteFormSchema>;
export const requestNoteSchema = z.object({
  id: uuid,
  text: z.string(),
  createdAt: z.string(),
  files: z.array(requestFileSchema).default([]),
});
