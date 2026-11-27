import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheckIcon } from 'lucide-react';
import { Button } from '@workspace/ui/components/button';
import { QueryState } from '@/components/query-state';
import {
  confirmTelegramLink,
  createTelegramLink,
  disconnectTelegram,
  telegramQuery,
} from './telegram-data';

export function TelegramNotifications() {
  const query = useQuery(telegramQuery);
  const client = useQueryClient();

  const start = useMutation({
    mutationFn: createTelegramLink,
    onSuccess: () => confirm.reset(),
  });
  const confirm = useMutation({
    mutationFn: confirmTelegramLink,
    onSuccess: async ({ status }) => {
      if (status === 'connected') {
        await client.invalidateQueries({ queryKey: telegramQuery.queryKey });
        start.reset();
      }
    },
  });
  const disconnect = useMutation({
    mutationFn: disconnectTelegram,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: telegramQuery.queryKey }),
  });

  const status = query.data?.status;
  const busy = start.isPending || confirm.isPending || disconnect.isPending;
  const expired = confirm.data?.status === 'expired';
  const link = start.data;
  const error = start.error || confirm.error || disconnect.error;

  return (
    <section
      aria-labelledby="telegram-notifications"
      className="space-y-3 rounded-2xl border p-4"
    >
      <div className="space-y-1">
        <h2 id="telegram-notifications" className="font-medium">
          Уведомления в Telegram
        </h2>
        <p role="status" className="text-sm text-muted-foreground">
          {status === 'unavailable' && 'Бот ещё не настроен на сервере.'}
          {status === 'disconnected' &&
            'Получайте уведомления о новых заявках.'}
          {status === 'connected' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-2 py-0.5 font-medium text-green-700 dark:text-green-400">
              <CircleCheckIcon aria-hidden="true" className="size-3.5" />
              Подключено
            </span>
          )}
        </p>
      </div>

      <QueryState
        loading={query.isLoading}
        error={query.error}
        retry={() => void query.refetch()}
      />

      {link && !expired && (
        <p className="text-sm text-muted-foreground">
          Откройте бота, нажмите «Старт» и вернитесь сюда, чтобы проверить
          подключение.
        </p>
      )}
      {confirm.data?.status === 'waiting' && (
        <p role="status" className="text-sm text-muted-foreground">
          Бот ещё не получил «Старт». Проверьте, что нажали кнопку в Telegram.
        </p>
      )}
      {expired && (
        <p role="status" className="text-sm text-muted-foreground">
          Ссылка больше не действует. Создайте новую.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Не удалось выполнить действие. Попробуйте ещё раз.
        </p>
      )}

      {(status === 'connected' || status === 'disconnected') && (
        <div className="flex flex-wrap gap-2">
          {link && !expired ? (
            <>
              <Button
                nativeButton={false}
                render={
                  <a
                    href={`https://t.me/${link.username}?start=${link.code}`}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
                className="h-11 motion-reduce:transition-none"
              >
                Открыть Telegram
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => confirm.mutate(link.code)}
                className="h-11 motion-reduce:transition-none"
              >
                {confirm.isPending ? 'Проверяем…' : 'Проверить подключение'}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant={status === 'connected' ? 'outline' : 'default'}
                disabled={busy}
                onClick={() => start.mutate()}
                className="h-11 motion-reduce:transition-none"
              >
                {expired
                  ? 'Создать новую ссылку'
                  : status === 'connected'
                    ? 'Сменить чат'
                    : 'Подключить Telegram'}
              </Button>
              {status === 'connected' && (
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={() => disconnect.mutate()}
                  className="h-11 motion-reduce:transition-none"
                >
                  Отключить
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
