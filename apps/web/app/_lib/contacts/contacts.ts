import { cacheLife, cacheTag } from 'next/cache';
import { FetchError } from 'ofetch';
import { api } from '@/lib/api';
import { contactsSchema, type Contacts } from './contacts-schema';

export async function getContacts(): Promise<Contacts | null> {
  'use cache';

  cacheTag('contacts');
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });

  try {
    const response = await api<Contacts>('/contacts', {
      method: 'GET',
    });

    return contactsSchema.parse(response);
  } catch (error) {
    if (error instanceof FetchError && error.statusCode === 404) {
      return null;
    }

    throw error;
  }
}

export function getPhoneHref(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits === ''
    ? undefined
    : `tel:${phone.trimStart().startsWith('+') ? '+' : ''}${digits}`;
}
