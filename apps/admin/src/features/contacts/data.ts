import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ContactFormValues } from './contacts-form-schema';
import { contactsSchema } from './schemas';

export const contactsQuery = queryOptions({
  queryKey: ['contacts'],
  meta: { errorTitle: 'Не удалось загрузить контакты' },
  queryFn: async ({ signal }) =>
    contactsSchema.parse(await api('/contacts', { signal })),
});

export async function updateContacts(body: ContactFormValues) {
  return contactsSchema.parse(
    await api('/admin/contacts', { method: 'PATCH', body })
  );
}
