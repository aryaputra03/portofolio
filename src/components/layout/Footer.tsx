import { Link } from 'react-router-dom';
import { useLocale } from '@/lib/i18n/useLocale';

export function Footer() {
  const { t, localizedPath } = useLocale();

  return (
    <footer className="border-t border-border-subtle">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-5 px-4 py-[26px] text-text-muted sm:px-8">
        <span>{t('footer.copyright')}</span>
        <Link to={localizedPath('/privacy')}>{t('footer.privacy')}</Link>
        <Link to={localizedPath('/contact')}>{t('footer.email')}</Link>
      </div>
    </footer>
  );
}
