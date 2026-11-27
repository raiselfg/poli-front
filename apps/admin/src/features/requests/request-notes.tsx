import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldError, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { Textarea } from '@workspace/ui/components/textarea';
import { FetchError } from 'ofetch';
import { useController, useForm } from 'react-hook-form';
import { QueryState } from '@/components/query-state';
import { date } from '@/lib/date';
import { errorMessage, notifyError } from '@/lib/errors';
import { addRequestNote, requestNotesQuery } from './data';
import { RequestAttachment } from './request-attachment';
import {
  noteFileExtensions,
  requestNoteFormSchema,
  type RequestNoteForm,
} from './schemas';

export function RequestNotes({ requestId }: { requestId: string }) {
  const options = requestNotesQuery(requestId);
  const notes = useQuery(options);
  const client = useQueryClient();
  const form = useForm({
    resolver: zodResolver(requestNoteFormSchema),
    defaultValues: { text: '', files: [] },
  });
  const add = useMutation({
    mutationFn: (values: RequestNoteForm) => addRequestNote(requestId, values),
    onSuccess: async () => {
      form.reset();
      await client.invalidateQueries({ queryKey: options.queryKey });
    },
    onError: (error) =>
      notifyError(
        'Не удалось добавить заметку',
        error instanceof FetchError && error.statusCode === 413
          ? 'Проверьте размер вложений. Каждый файл должен быть не больше 5 МБ.'
          : errorMessage(error)
      ),
  });
  const {
    field,
    fieldState: { error },
  } = useController({ control: form.control, name: 'text' });

  const {
    field: { value: files, ref: fileInputRef, onBlur: onFilesBlur },
    fieldState: { error: fileError },
  } = useController({
    control: form.control,
    name: 'files',
  });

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
        onSubmit={form.handleSubmit((values) => add.mutate(values))}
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
        <Field>
          <FieldLabel htmlFor="request-note-files">Вложения</FieldLabel>
          <Input
            id="request-note-files"
            type="file"
            ref={fileInputRef}
            multiple
            accept={noteFileExtensions.join(',')}
            disabled={add.isPending}
            aria-invalid={Boolean(fileError)}
            aria-describedby={
              fileError
                ? 'note-files-help request-note-files-error'
                : 'note-files-help'
            }
            onBlur={onFilesBlur}
            onChange={(event) => {
              const selected = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = '';
              if (selected.length > 0) {
                form.setValue('files', [...files, ...selected], {
                  shouldValidate: true,
                });
              }
            }}
          />
          <p id="note-files-help" className="text-sm text-muted-foreground">
            До 5 файлов по 5 МБ. PDF, JPG, PNG, WebP, DOCX, DWG или DXF.
          </p>
          <FieldError id="request-note-files-error" errors={[fileError]} />
          {files.length > 0 && (
            <ul className="space-y-1">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="min-w-0 text-sm wrap-anywhere">
                    {file.name}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={add.isPending}
                    aria-label={`Убрать ${file.name}`}
                    onClick={() =>
                      form.setValue(
                        'files',
                        files.filter((_, i) => i !== index),
                        { shouldValidate: true }
                      )
                    }
                  >
                    Убрать
                  </Button>
                </li>
              ))}
            </ul>
          )}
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
                {note.files.length > 0 && (
                  <ul className="divide-y">
                    {note.files.map((file) => (
                      <li key={file.id} className="py-3">
                        <RequestAttachment
                          requestId={requestId}
                          noteId={note.id}
                          file={file}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Заметок пока нет.</p>
        ))}
    </section>
  );
}
