import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldError, FieldLabel } from '@workspace/ui/components/field';
import { Textarea } from '@workspace/ui/components/textarea';
import { useController, useForm } from 'react-hook-form';
import { QueryState } from '@/components/query-state';
import { date } from '@/lib/date';
import { errorMessage, notifyError } from '@/lib/errors';
import { addRequestNote, requestNotesQuery } from './data';
import { requestNoteFormSchema } from './schemas';

export function RequestNotes({ requestId }: { requestId: string }) {
  const options = requestNotesQuery(requestId);
  const notes = useQuery(options);
  const client = useQueryClient();
  const form = useForm({
    resolver: zodResolver(requestNoteFormSchema),
    defaultValues: { text: '' },
  });
  const add = useMutation({
    mutationFn: (text: string) => addRequestNote(requestId, text),
    onSuccess: async () => {
      form.reset();
      await client.invalidateQueries({ queryKey: options.queryKey });
    },
    onError: (error) =>
      notifyError('Не удалось добавить заметку', errorMessage(error)),
  });
  const {
    field,
    fieldState: { error },
  } = useController({ control: form.control, name: 'text' });

  return (
    <section
      aria-labelledby="request-notes-heading"
      className="space-y-4 border-t pt-5"
    >
      <h2 id="request-notes-heading" className="font-medium">
        Заметки менеджера
      </h2>
      <form
        className="space-y-3"
        onSubmit={form.handleSubmit(({ text }) => add.mutate(text))}
        noValidate
      >
        <Field>
          <FieldLabel htmlFor="request-note">Новая заметка</FieldLabel>
          <Textarea
            id="request-note"
            className="min-h-24"
            rows={3}
            readOnly={add.isPending}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'request-note-error' : undefined}
            {...field}
          />
          <FieldError id="request-note-error" errors={[error]} />
        </Field>
        <Button type="submit" disabled={add.isPending} className="h-11">
          {add.isPending ? 'Сохранение…' : 'Добавить заметку'}
        </Button>
      </form>
      <QueryState
        loading={notes.isLoading}
        error={notes.error}
        retry={() => void notes.refetch()}
      />
      {notes.data &&
        (notes.data.length ? (
          <ul className="divide-y">
            {notes.data.map((note) => (
              <li key={note.id} className="space-y-1 py-3">
                <time
                  dateTime={note.createdAt}
                  className="text-sm text-muted-foreground"
                >
                  {date(note.createdAt)}
                </time>
                <p className="wrap-anywhere whitespace-pre-wrap">{note.text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Заметок пока нет.</p>
        ))}
    </section>
  );
}
