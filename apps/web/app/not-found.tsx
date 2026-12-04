import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { action, heading, textLink, wrap } from './_components/landing-styles';

export const metadata: Metadata = {
  title: 'Страница не найдена',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex-1">
      <section
        aria-labelledby="not-found-title"
        className={`${wrap} py-section`}
      >
        <div className="max-w-2xl">
          <p className="text-accent-ink font-mono text-sm font-bold">404</p>
          <h1 id="not-found-title" className={`${heading} mt-3`}>
            Страница не найдена
          </h1>
          <p className="text-ink-muted mt-5 text-lg leading-relaxed">
            Запрошенная страница была перемещена или удалена. Вы можете
            вернуться на главную страницу, перейти к каталогу продукции или
            отправить заявку на изготовление.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/" className={action}>
              <ArrowLeft aria-hidden="true" />
              На главную
            </Link>
            <Link href="/#catalog" className={textLink}>
              Смотреть продукцию
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/#request" className={textLink}>
              Прислать чертёж
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
