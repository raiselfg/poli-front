import { z } from 'zod';

const uuid = z.uuid();
export const statusSchema = z.enum([
  'new',
  'in_progress',
  'clarifying',
  'quote_sent',
  'waiting_reply',
  'completed',
  'cancelled',
]);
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

export const MAX_NOTE_FILES = 5;
const MAX_NOTE_FILE_SIZE = 5 * 1024 * 1024;

export const requestNoteFormSchema = z.object({
  text: z.string().trim().min(1, 'Введите заметку'),
  files: z
    .array(z.file())
    .max(MAX_NOTE_FILES, `Можно прикрепить до ${MAX_NOTE_FILES} файлов`)
    .superRefine((files, context) => {
      const empty = files.find((file) => file.size === 0);
      if (empty) {
        context.addIssue({
          code: 'custom',
          message: `Файл «${empty.name}» пустой`,
        });
        return;
      }
      const oversized = files.find((file) => file.size > MAX_NOTE_FILE_SIZE);
      if (oversized) {
        context.addIssue({
          code: 'custom',
          message: `Файл «${oversized.name}» больше 5 МБ`,
        });
        return;
      }
      const unsupported = files.find(({ name }) => {
        const dot = name.lastIndexOf('.');
        return (
          dot <= 0 ||
          !noteFileExtensions.includes(name.slice(dot).toLowerCase())
        );
      });
      if (unsupported) {
        context.addIssue({
          code: 'custom',
          message: `Неподдерживаемый формат файла «${unsupported.name}»`,
        });
      }
    }),
});
export type RequestNoteForm = z.infer<typeof requestNoteFormSchema>;
export const requestNoteSchema = z.object({
  id: uuid,
  text: z.string(),
  createdAt: z.string(),
  files: z.array(requestFileSchema).default([]),
});
