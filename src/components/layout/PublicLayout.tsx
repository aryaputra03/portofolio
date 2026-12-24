import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SkipLink } from '@/components/layout/SkipLink';
import { LocaleProvider } from '@/lib/i18n/LocaleContext';
import type { Locale } from '@/lib/i18n/types';

export interface PublicLayoutProps {
  locale: Locale;
}

function getRouteKeyWithoutLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(en|id)(?=\/|$)/, '');
  return stripped === '' ? '/' : stripped;
}

export function PublicLayout({ locale }: PublicLayoutProps) {
  const location = useLocation();
  // Key transition wrapper WITHOUT locale prefix so EN <-> ID toggles never remount forms or filters (FR-04).
  const routeKey = getRouteKeyWithoutLocale(location.pathname);

  return (
    <LocaleProvider locale={locale}>
      <div className="flex min-h-dvh flex-col">
        <SkipLink />
        <Header />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-8 sm:py-12"
        >
          <div key={routeKey} className="page-enter">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </LocaleProvider>
  );
}
