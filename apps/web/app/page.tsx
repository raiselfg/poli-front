import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Catalog } from './_components/catalog/catalog';
import { Contacts } from './_components/contacts/contacts';
import { Faq } from './_components/faq/faq';
import { Hero } from './_components/hero/hero';
import { Industries } from './_components/industries/industries';
import { OrderTerms } from './_components/order-terms/order-terms';
import { ProductionCapabilities } from './_components/production-capabilities/production-capabilities';
import { Request } from './_components/request/request';
import { StructuredData } from './_components/structured-data/structured-data';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { url: '/' },
};

export default function Home() {
  return (
    <main>
      <Suspense fallback={null}>
        <StructuredData />
      </Suspense>
      <Hero />
      <ProductionCapabilities />
      <Catalog />
      <Industries />
      <OrderTerms />
      <Faq />
      <Request />
      <Contacts />
    </main>
  );
}
