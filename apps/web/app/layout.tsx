import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SiteToaster } from '@/components/site-theme';
import { brandName } from '@/lib/brand';
import {
  defaultDescription,
  defaultShareImage,
  defaultTitle,
  metadataBase,
  siteKeywords,
  siteVerification,
} from '@/lib/site';
import { themeScript } from '@/lib/theme';
import { SiteFooter } from './_components/site-footer/site-footer';
import { SiteHeader } from './_components/site-header/site-header';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-inter',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  preload: false,
  weight: ['500', '700'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase,
  applicationName: brandName,
  title: {
    default: defaultTitle,
    template: `%s — ${brandName}`,
  },
  description: defaultDescription,
  keywords: siteKeywords,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: brandName,
    locale: 'ru_RU',
    title: defaultTitle,
    description: defaultDescription,
    images: metadataBase === undefined ? undefined : [defaultShareImage],
  },
  twitter: {
    card: metadataBase === undefined ? 'summary' : 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: metadataBase === undefined ? undefined : [defaultShareImage.url],
  },
  verification: siteVerification,
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f4f2' },
    { media: '(prefers-color-scheme: dark)', color: '#181c1e' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="ru"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`h-full scroll-pt-[88px] font-sans antialiased motion-safe:scroll-smooth max-[700px]:scroll-pt-[74px] ${inter.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://s3.alvinpoliurethane.ru"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://s3.alvinpoliurethane.ru" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <div
          id="top"
          className="landing bg-bg text-ink flex min-h-dvh flex-col"
        >
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
        <SiteToaster />
      </body>
    </html>
  );
}
