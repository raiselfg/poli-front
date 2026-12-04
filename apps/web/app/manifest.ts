import type { MetadataRoute } from 'next';
import { brandName } from '@/lib/brand';
import { defaultDescription, defaultTitle } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: defaultTitle,
    short_name: brandName,
    description: defaultDescription,
    start_url: '/',
    display: 'standalone',
    lang: 'ru',
    background_color: '#f4f4f2',
    theme_color: '#2a7b76',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
