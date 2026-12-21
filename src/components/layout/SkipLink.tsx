import { useLocale } from '@/lib/i18n/useLocale';

export function SkipLink() {
  const { t } = useLocale();

  return (
    <a href="#main-content" className="skip-link">
      {t('nav.skipToContent')}
    </a>
  );
}
