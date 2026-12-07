import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/lib/api';
import {
  requestDetailSchema,
  requestNoteFormSchema,
  requestNoteSchema,
  requestSchema,
  statusSchema,
  type RequestNoteForm,
} from './schemas';

const requestListSchema = z.array(requestSchema);
const requestSummarySchema = z.record(statusSchema, z.number());

export const requestsQuery = queryOptions({
  queryKey: ['requests'],
  meta: { errorTitle: 'Не удалось загрузить заявки' },
  queryFn: async ({ signal }) =>
    requestListSchema.parse(await api('/admin/requests', { signal })),
});

export const requestsSummaryQuery = queryOptions({
  queryKey: [...requestsQuery.queryKey, 'summary'],
  meta: { errorTitle: 'Не удалось загрузить сводку заявок' },
  queryFn: async ({ signal }) =>
    requestSummarySchema.parse(
      await api('/admin/requests/summary', { signal })
    ),
});

export function requestQuery(id: string) {
  return queryOptions({
    queryKey: [...requestsQuery.queryKey, id],
    meta: { errorTitle: 'Не удалось загрузить заявку' },
    queryFn: async ({ signal }) =>
      requestDetailSchema.parse(await api(`/admin/requests/${id}`, { signal })),
  });
}

export function fetchRequestFile(
  requestId: string,
  fileId: string,
  signal?: AbortSignal,
  noteId?: string
) {
  if (noteId) {
    return api(`/admin/requests/${requestId}/notes/${noteId}/files/${fileId}`, {
      responseType: 'blob',
      signal,
    });
  }
  return api(`/admin/requests/${requestId}/file`, {
    query: { file_id: fileId },
    responseType: 'blob',
    signal,
  });
}

export function requestFileQuery(
  requestId: string,
  fileId: string,
  noteId?: string
) {
  return queryOptions({
    queryKey: ['request-file', requestId, noteId ?? null, fileId],
    meta: { errorTitle: 'Не удалось загрузить предпросмотр вложения' },
    staleTime: Infinity,
    gcTime: 10 * 60_000,
    queryFn: ({ signal }) =>
      fetchRequestFile(requestId, fileId, signal, noteId),
  });
}

export async function updateRequestStatus(id: string, status: string) {
  return requestDetailSchema.parse(
    await api(`/admin/requests/${id}`, {
      method: 'PATCH',
      body: { status: statusSchema.parse(status) },
    })
  );
}

export function requestNotesQuery(requestId: string) {
  return queryOptions({
    queryKey: ['request-notes', requestId],
    meta: { errorTitle: 'Не удалось загрузить заметки' },
    queryFn: async ({ signal }) =>
      z
        .array(requestNoteSchema)
        .parse(await api(`/admin/requests/${requestId}/notes`, { signal })),
  });
}

export async function addRequestNote(
  requestId: string,
  values: RequestNoteForm
) {
  const { text, files } = requestNoteFormSchema.parse(values);
  const endpoint = `/admin/requests/${requestId}/notes`;
  if (files.length === 0) {
    return requestNoteSchema.parse(
      await api(endpoint, { method: 'POST', body: { text } })
    );
  }

  const body = new FormData();
  body.set('text', text);
  for (const file of files) body.append('file', file);
  return requestNoteSchema.parse(
    await api(endpoint + '/with-files', { method: 'POST', body })
  );
}
