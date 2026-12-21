import { Button } from '@/components/ui/Button';
import { useLocale } from '@/lib/i18n/useLocale';

export interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className = '' }: LanguageToggleProps) {
  const { locale, switchLocale, t } = useLocale();
  const nextLocale = locale === 'en' ? 'id' : 'en';

  return (
    <Button
      variant="secondary"
      aria-label={t('nav.toggleAria')}
      onClick={() => switchLocale(nextLocale)}
      className={['px-3.5 py-2 whitespace-nowrap', className].filter(Boolean).join(' ')}
    >
      <span className={locale === 'en' ? 'text-white' : 'text-text-muted'}>EN</span>
      <span aria-hidden="true" className="text-text-muted">
        |
      </span>
      <span className={locale === 'id' ? 'text-white' : 'text-text-muted'}>ID</span>
    </Button>
  );
}
