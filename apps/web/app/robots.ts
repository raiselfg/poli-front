import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
      {
        userAgent: 'Yandex',
        allow: '/',
        other: {
          'Clean-param':
            'utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&gclid&fbclid&_openstat&from&etext /',
        },
      },
    ],
    ...(siteOrigin === undefined
      ? {}
      : {
          sitemap: `${siteOrigin}/sitemap.xml`,
          host: siteOrigin,
        }),
  };
}
