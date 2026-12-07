import { QueryCache, QueryClient, queryOptions } from '@tanstack/react-query';
import { api, userSchema } from '@/lib/api';
import { errorMessage, notifyError } from '@/lib/errors';

export const sessionQuery = queryOptions({
  queryKey: ['auth', 'me'],
  staleTime: 60_000,
  queryFn: async ({ signal }) =>
    userSchema.parse(await api('/auth/me', { signal })),
});

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      const title = query.meta?.errorTitle;
      notifyError(
        typeof title === 'string' ? title : 'Не удалось загрузить данные',
        errorMessage(error)
      );
    },
  }),
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30_000,
    },
  },
});
