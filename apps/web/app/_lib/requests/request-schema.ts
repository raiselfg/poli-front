import { z } from 'zod';

export const maxFiles = 3;
export const maxFileSize = 5 * 1024 * 1024;
export const acceptedExtensions = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'docx',
  'dwg',
  'dxf',
];

const requestFileSchema = z.file().superRefine((file, context) => {
  const extensionStart = file.name.lastIndexOf('.');
  let message: string;
  if (file.size === 0) {
    message = `Файл «${file.name}» пуст.`;
  } else if (file.size > maxFileSize) {
    message = `Файл «${file.name}» превышает 5 МБ.`;
  } else if (
    extensionStart <= 0 ||
    !acceptedExtensions.includes(
      file.name.slice(extensionStart + 1).toLowerCase()
    )
  ) {
    message = `Неподдерживаемый формат файла «${file.name}».`;
  } else {
    return;
  }

  context.addIssue({ code: 'custom', message });
});

export const requestFilesSchema = z
  .array(requestFileSchema)
  .max(maxFiles, 'Можно прикрепить до 3 файлов');

export const requestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Укажите имя')
    .max(100, 'Не более 100 символов'),
  phone: z
    .string()
    .trim()
    .regex(/^\+7 \d{3}-\d{3}-\d{2}-\d{2}$/, 'Введите номер телефона'),
  comment: z.string(),
  consent: z
    .boolean()
    .refine(
      (value) => value,
      'Подтвердите согласие на обработку персональных данных'
    ),
  files: requestFilesSchema,
});

export type RequestInput = z.output<typeof requestSchema>;
