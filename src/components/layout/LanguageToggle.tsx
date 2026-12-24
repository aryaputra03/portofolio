import { useLocale } from '@/lib/i18n/useLocale';

export interface LanguageToggleProps {
  className?: string;
}

/**
 * Tactile segmented EN | ID toggle with a GPU-composited sliding pill indicator.
 */
export function LanguageToggle({ className = '' }: LanguageToggleProps) {
  const { locale, switchLocale, t } = useLocale();
  const targetLocale = locale === 'en' ? 'id' : 'en';

  return (
    <button
      type="button"
      aria-label={t('nav.toggleAria')}
      onClick={() => switchLocale(targetLocale)}
      className={[
        'relative inline-grid min-h-[38px] cursor-pointer grid-cols-2 items-center rounded-[8px] border border-border-control bg-bg-surface p-0.5 font-mono text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150 hover:border-border-secondary-btn touch-manipulation active:scale-[0.97]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[6px] bg-bg-surface-alt shadow-[0_0_0_1px_var(--color-border-control)_inset] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: locale === 'id' ? 'translateX(100%)' : 'translateX(0%)',
        }}
      />
      <span
        className={[
          'relative z-10 px-2.5 py-1.5 transition-colors duration-150',
          locale === 'en' ? 'text-white' : 'text-text-muted',
        ].join(' ')}
      >
        EN
      </span>
      <span
        className={[
          'relative z-10 px-2.5 py-1.5 transition-colors duration-150',
          locale === 'id' ? 'text-white' : 'text-text-muted',
        ].join(' ')}
      >
        ID
      </span>
    </button>
  );
}
