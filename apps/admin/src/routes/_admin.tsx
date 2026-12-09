import { createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { FetchError } from 'ofetch';
import { QueryState } from '@/components/query-state';
import { AdminLayout } from '@/components/admin-layout';
import { errorMessage, notifyError } from '@/lib/errors';
import { queryClient } from '@/lib/query-client';
import { sessionQuery } from '@/features/auth/data';
export const Route = createFileRoute('/_admin')({
  beforeLoad: async () => {
    try {
      await queryClient.ensureQueryData(sessionQuery);
    } catch (error) {
      if (error instanceof FetchError && error.statusCode === 401) {
        queryClient.removeQueries({ queryKey: sessionQuery.queryKey });
        throw redirect({ to: '/auth/login' });
      }
      notifyError('Не удалось проверить сессию', errorMessage(error));
      throw error;
    }
  },
  component: AdminLayout,
  errorComponent: ({ error }) => <AuthError error={error} />,
});
function AuthError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-lg p-6">
      <QueryState
        loading={false}
        error={error}
        retry={() => void router.invalidate()}
      />
    </main>
  );
}
