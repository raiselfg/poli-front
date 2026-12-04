import type { MetadataRoute } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { legalUpdatedAtIso } from '@/lib/legal';
import { siteOrigin } from '@/lib/site';
import { getCategories } from './_lib/catalog/catalog';
import { getContacts } from './_lib/contacts/contacts';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (siteOrigin === undefined) {
    return [];
  }

  const [categories, contacts] = await Promise.all([
    getCategories().catch((error: unknown) => {
      unstable_rethrow(error);
      return [];
    }),
    getContacts().catch((error: unknown) => {
      unstable_rethrow(error);
      return null;
    }),
  ]);

  const homeImages = Array.from(
    new Set([
      `${siteOrigin}/images/polyurethane-workshop.webp`,
      `${siteOrigin}/images/alvin-share.png`,
      ...categories.flatMap((category) =>
        category.images.map((image) => image.url)
      ),
    ])
  );

  const updatedAt = contacts?.updated_at.trim() ?? '';
  const homeLastModified =
    updatedAt !== '' && !Number.isNaN(Date.parse(updatedAt))
      ? updatedAt
      : legalUpdatedAtIso;

  return [
    {
      url: `${siteOrigin}/`,
      lastModified: homeLastModified,
      changeFrequency: 'weekly',
      priority: 1,
      images: homeImages,
    },
    {
      url: `${siteOrigin}/privacy`,
      lastModified: legalUpdatedAtIso,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${siteOrigin}/terms`,
      lastModified: legalUpdatedAtIso,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${siteOrigin}/cookies`,
      lastModified: legalUpdatedAtIso,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
