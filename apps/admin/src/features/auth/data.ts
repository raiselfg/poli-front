import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { userSchema, type LoginValues } from './schemas';

export const sessionQuery = queryOptions({
  queryKey: ['auth', 'me'],
  staleTime: 60_000,
  queryFn: async ({ signal }) =>
    userSchema.parse(await api('/auth/me', { signal })),
});

export async function login(values: LoginValues) {
  return userSchema.parse(
    await api('/auth/login', { method: 'POST', body: values })
  );
}
