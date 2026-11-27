import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/lib/api';

const endpoint = '/admin/telegram';
const statusSchema = z.object({
  status: z.enum(['unavailable', 'disconnected', 'connected']),
});
const linkSchema = z.object({
  username: z.string().regex(/^[A-Za-z0-9_]+$/),
  code: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
});
const confirmationSchema = z.object({
  status: z.enum(['waiting', 'expired', 'connected']),
});

export const telegramQuery = queryOptions({
  queryKey: ['telegram'],
  meta: { errorTitle: 'Не удалось загрузить настройки Telegram' },
  queryFn: async ({ signal }) =>
    statusSchema.parse(await api(endpoint, { signal })),
});

export async function createTelegramLink() {
  return linkSchema.parse(await api(endpoint + '/link', { method: 'POST' }));
}

export async function confirmTelegramLink(code: string) {
  return confirmationSchema.parse(
    await api(endpoint + '/link/confirm', { method: 'POST', body: { code } })
  );
}

export async function disconnectTelegram() {
  return statusSchema.parse(await api(endpoint, { method: 'DELETE' }));
}
