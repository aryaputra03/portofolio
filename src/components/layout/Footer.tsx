import { Link } from 'react-router-dom';
import { useLocale } from '@/lib/i18n/useLocale';

export function Footer() {
  const { locale, t, localizedPath } = useLocale();

  return (
    <footer className="border-t border-border-subtle bg-bg-page">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.webp"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              decoding="async"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-heading text-[16px] font-semibold tracking-[-0.02em] text-text-primary">
                {t('brand.first')} {t('brand.second')}
              </span>
              <span className="font-mono text-[12px] text-text-muted">{t('home.heroEyebrow')}</span>
            </div>
          </div>

          <nav
            aria-label={t('footer.navAria')}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]"
          >
            <Link
              to={localizedPath('/projects')}
              className="text-text-nav no-underline hover:text-white"
            >
              {t('nav.projects')}
            </Link>
            <Link
              to={localizedPath('/lab')}
              className="text-text-nav no-underline hover:text-white"
            >
              {t('nav.lab')}
            </Link>
            <Link
              to={localizedPath('/notes')}
              className="text-text-nav no-underline hover:text-white"
            >
              {t('nav.notes')}
            </Link>
            <Link
              to={localizedPath('/contact')}
              className="text-text-nav no-underline hover:text-white"
            >
              {t('footer.email')}
            </Link>
            <Link
              to={localizedPath('/privacy')}
              className="text-text-nav no-underline hover:text-white"
            >
              {t('footer.privacy')}
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[12px] text-text-muted">
          <span>{t('footer.copyright')}</span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-signal" />
            <span>{locale.toUpperCase()}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
