import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SkipLink } from '@/components/layout/SkipLink';
import { LocaleProvider } from '@/lib/i18n/LocaleContext';
import type { Locale } from '@/lib/i18n/types';

export interface PublicLayoutProps {
  locale: Locale;
}

export function PublicLayout({ locale }: PublicLayoutProps) {
  return (
    <LocaleProvider locale={locale}>
      <div className="flex min-h-screen flex-col">
        <SkipLink />
        <Header />
        <main id="main-content" className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-10 sm:px-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    </LocaleProvider>
  );
}
