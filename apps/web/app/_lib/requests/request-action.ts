'use server';

import { FetchError } from 'ofetch';
import { maxFiles, requestSchema, type RequestInput } from './request-schema';
import { createRequest } from './requests';

type RequestSubmission =
  | { ok: true; message: string; description: string }
  | { ok: false; message?: string; field?: keyof RequestInput };

export async function submitRequest(
  formData: FormData
): Promise<RequestSubmission> {
  const parsed = requestSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    comment: formData.get('comment') ?? '',
    consent: formData.get('consent') === 'true',
    files: formData.getAll('file'),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      field: requestSchema
        .keyof()
        .options.find((field) => field === issue.path[0]),
      message: issue.message,
    };
  }

  try {
    await createRequest(parsed.data);
    return {
      ok: true,
      message: 'Заявка отправлена',
      description: 'Мы свяжемся с вами.',
    };
  } catch (error) {
    if (error instanceof FetchError) {
      const data: unknown = error.data;
      const detail =
        typeof data === 'object' && data !== null && 'detail' in data
          ? data.detail
          : undefined;
      if (error.statusCode === 400 && detail === 'Too many files')
        return {
          ok: false,
          field: 'files',
          message: `Можно прикрепить до ${String(maxFiles)} файлов.`,
        };
      if (error.statusCode === 413)
        return {
          ok: false,
          field: 'files',
          message:
            detail === 'File too large'
              ? 'Проверьте размер каждого файла. Максимум — 5 МБ.'
              : 'Вложения слишком большие. Уменьшите их общий размер.',
        };
      if (error.statusCode === 415)
        return {
          ok: false,
          field: 'files',
          message:
            'Не удалось прочитать вложение. Проверьте, что каждый файл открывается и соответствует своему формату.',
        };
      if (error.statusCode === 422)
        return {
          ok: false,
          message: 'Проверьте имя, телефон и вложения.',
        };
    }
    return { ok: false };
  }
}
