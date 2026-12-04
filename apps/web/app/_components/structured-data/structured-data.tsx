import { unstable_rethrow } from 'next/navigation';
import { brandName } from '@/lib/brand';
import { operator } from '@/lib/legal';
import {
  defaultDescription,
  defaultTitle,
  siteOrigin,
  toAbsoluteUrl,
} from '@/lib/site';
import { getCategories } from '../../_lib/catalog/catalog';
import { getContacts } from '../../_lib/contacts/contacts';
import { faqItems } from '../faq/faq-items';

export async function StructuredData() {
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

  const legalName =
    operator.name.trim() !== '' && operator.name !== 'Название компании'
      ? operator.name.trim()
      : undefined;

  const phone = contacts?.phone.trim() ?? '';
  const contactEmail = contacts?.email?.trim() ?? '';
  const streetAddress = contacts?.address.trim() ?? '';
  const telegramUrl = contacts?.telegram_url?.trim() ?? '';
  const whatsappUrl = contacts?.whatsapp_url?.trim() ?? '';
  const sameAs = [telegramUrl, whatsappUrl].filter((url) => url !== '');

  const rawLatitude = contacts?.latitude?.toString().trim() ?? '';
  const rawLongitude = contacts?.longitude?.toString().trim() ?? '';
  const latitude = rawLatitude === '' ? Number.NaN : Number(rawLatitude);
  const longitude = rawLongitude === '' ? Number.NaN : Number(rawLongitude);
  const hasGeo =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;

  const organizationId =
    siteOrigin === undefined ? undefined : `${siteOrigin}/#organization`;
  const websiteId =
    siteOrigin === undefined ? undefined : `${siteOrigin}/#website`;
  const webpageId =
    siteOrigin === undefined ? undefined : `${siteOrigin}/#webpage`;

  const logoUrl = toAbsoluteUrl('/images/alvin-logo.svg');
  const shareImageUrl = toAbsoluteUrl('/images/alvin-share.png');
  const workshopImageUrl = toAbsoluteUrl('/images/polyurethane-workshop.webp');
  const homeImages = [workshopImageUrl, shareImageUrl].filter(
    (url): url is string => url !== undefined
  );

  const organization: Record<string, unknown> = {
    '@type': ['Organization', 'LocalBusiness'],
    ...(organizationId === undefined ? {} : { '@id': organizationId }),
    name: brandName,
    alternateName: `Производство полиуретановых изделий «${brandName}»`,
    ...(legalName === undefined ? {} : { legalName }),
    ...(siteOrigin === undefined ? {} : { url: siteOrigin }),
    ...(logoUrl === undefined ? {} : { logo: logoUrl }),
    ...(homeImages.length === 0 ? {} : { image: homeImages }),
    description: defaultDescription,
    ...(phone === '' ? {} : { telephone: phone }),
    ...(contactEmail === '' ? {} : { email: contactEmail }),
    address: {
      '@type': 'PostalAddress',
      addressLocality: operator.city,
      addressCountry: 'RU',
      ...(streetAddress === '' ? {} : { streetAddress }),
    },
    ...(hasGeo
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude,
            longitude,
          },
        }
      : {}),
    areaServed: [
      { '@type': 'City', name: 'Санкт-Петербург' },
      { '@type': 'Country', name: 'Россия' },
      { '@type': 'Place', name: 'СНГ' },
    ],
    ...(sameAs.length === 0 ? {} : { sameAs }),
    ...(phone !== '' || contactEmail !== ''
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'sales',
            availableLanguage: 'Russian',
            ...(phone === '' ? {} : { telephone: phone }),
            ...(contactEmail === '' ? {} : { email: contactEmail }),
          },
        }
      : {}),
    knowsAbout: [
      'Производство полиуретановых изделий',
      'Изготовление деталей из полиуретана по чертежам',
      'Полиуретановые втулки',
      'Полиуретановые отбойники',
      'Полиуретановые демпферы',
      'Полиуретановые манжеты',
    ],
    ...(categories.length === 0
      ? {}
      : {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Продукция из полиуретана',
            itemListElement: categories.map((category) => {
              const categoryUrl =
                siteOrigin === undefined
                  ? undefined
                  : `${siteOrigin}/#category-${category.slug}`;
              const categoryImage = category.images.at(0)?.url;
              const description = category.description.trim();

              return {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: category.title,
                  serviceType: 'Изготовление полиуретановых изделий на заказ',
                  ...(description === '' ? {} : { description }),
                  ...(categoryUrl === undefined ? {} : { url: categoryUrl }),
                  ...(categoryImage === undefined
                    ? {}
                    : { image: categoryImage }),
                },
              };
            }),
          },
        }),
  };

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    ...(websiteId === undefined ? {} : { '@id': websiteId }),
    inLanguage: 'ru-RU',
    name: brandName,
    description: defaultDescription,
    ...(siteOrigin === undefined ? {} : { url: siteOrigin }),
    ...(organizationId === undefined
      ? {}
      : { publisher: { '@id': organizationId } }),
  };

  const webpage: Record<string, unknown> = {
    '@type': 'WebPage',
    ...(webpageId === undefined ? {} : { '@id': webpageId }),
    inLanguage: 'ru-RU',
    name: defaultTitle,
    description: defaultDescription,
    ...(siteOrigin === undefined ? {} : { url: `${siteOrigin}/` }),
    ...(websiteId === undefined ? {} : { isPartOf: { '@id': websiteId } }),
    ...(organizationId === undefined
      ? {}
      : { about: { '@id': organizationId } }),
    ...(workshopImageUrl === undefined
      ? {}
      : { primaryImageOfPage: workshopImageUrl }),
  };

  const faqPage: Record<string, unknown> = {
    '@type': 'FAQPage',
    inLanguage: 'ru-RU',
    mainEntity: faqItems.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  };

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [organization, website, webpage, faqPage],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, '\\u003c'),
      }}
    />
  );
}
