import type { Metadata } from 'next';
import { z } from 'zod';
import { brandName } from './brand';

const rawSiteUrl = process.env.SITE_URL?.trim() ?? '';

export const metadataBase =
  rawSiteUrl === ''
    ? undefined
    : new URL(z.url({ protocol: /^https?$/ }).parse(rawSiteUrl));

export const siteOrigin = metadataBase?.origin;

export function toAbsoluteUrl(path: string): string | undefined {
  return metadataBase === undefined
    ? undefined
    : new URL(path, metadataBase).href;
}

export const defaultTitle = `Производство изделий из полиуретана на заказ в СПб — ${brandName}`;

export const defaultDescription =
  'Производство полиуретановых изделий на заказ в Санкт-Петербурге: втулки, отбойники, демпферы, манжеты и детали по чертежу, эскизу или фото. Доставка по России и СНГ.';

export const siteKeywords = [
  'изделия из полиуретана',
  'производство полиуретановых изделий',
  'детали из полиуретана на заказ',
  'изготовление полиуретана по чертежам',
  'полиуретановые втулки',
  'полиуретановые отбойники',
  'полиуретановые демпферы',
  'полиуретановые манжеты',
  'производство полиуретана Санкт-Петербург',
];

export const defaultShareImage = {
  url: '/images/alvin-share.png',
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: `${brandName} — производство полиуретановых изделий на заказ в Санкт-Петербурге`,
};

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim() ?? '';
const yandexVerification = process.env.YANDEX_VERIFICATION?.trim() ?? '';

export const siteVerification: Metadata['verification'] =
  googleVerification === '' && yandexVerification === ''
    ? undefined
    : {
        ...(googleVerification === '' ? {} : { google: googleVerification }),
        ...(yandexVerification === '' ? {} : { yandex: yandexVerification }),
      };
