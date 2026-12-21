import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Chip } from '@/components/ui/Chip';
import { Tag } from '@/components/ui/Tag';
import type { PublicSettings } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { safeHttpUrl } from '@/lib/utils/format';

export interface HeroProps {
  settings: PublicSettings;
}

export function Hero({ settings }: HeroProps) {
  const { t, localizedPath } = useLocale();

  const availabilityKey = settings.profile?.availability ?? 'open';
  const cvEnUrl = safeHttpUrl(settings.cv?.en?.url) ?? '/cv/cv-en-v1.pdf';
  const cvIdUrl = safeHttpUrl(settings.cv?.id?.url) ?? '/cv/cv-id-v1.pdf';
  const githubUrl = safeHttpUrl(settings.profile?.github_url);
  const linkedinUrl = safeHttpUrl(settings.profile?.linkedin_url);

  return (
    <section className="grid grid-cols-1 items-center gap-10 border-b border-border-subtle pb-10 md:grid-cols-[1.3fr_1fr]">
      <div className="flex min-w-0 flex-col gap-4">
        <Tag>{t('home.heroEyebrow')}</Tag>
        <Chip className="w-fit">{t(`availability.${availabilityKey}`)}</Chip>

        <h1 className="m-0 text-[32px] font-semibold leading-[1.15] text-text-primary sm:text-[38px]">
          {t('home.heroTitlePrefix')}
          <span className="text-gradient-highlight">{t('home.heroTitleHighlight')}</span>
        </h1>

        <p className="m-0 max-w-2xl text-[15px] text-text-muted">{t('home.heroSubtitle')}</p>

        {/* CTA priority order per FR-02: CV (Primary) -> GitHub/LinkedIn (Secondary) -> Brief (Tertiary) */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={cvEnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses('primary')}
          >
            {t('home.downloadCvEn')}
          </a>
          <a
            href={cvIdUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses('secondary')}
          >
            {t('home.downloadCvId')}
          </a>
          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary')}
            >
              {t('home.github')}
            </a>
          ) : (
            <span aria-disabled="true" className={buttonClasses('secondary', 'opacity-55')}>
              {t('home.github')}
            </span>
          )}
          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary')}
            >
              {t('home.linkedin')}
            </a>
          ) : (
            <span aria-disabled="true" className={buttonClasses('secondary', 'opacity-55')}>
              {t('home.linkedin')}
            </span>
          )}
        </div>

        <p className="m-0 pt-1">
          <Link to={localizedPath('/contact')} className="font-medium underline underline-offset-4">
            {t('home.discussProject')}
          </Link>
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-[360px] justify-center md:max-w-none">
        <div
          className="bg-gradient-icon flex h-[280px] w-full max-w-[360px] items-center justify-center px-6 text-center text-[14px] font-medium text-white sm:h-[320px]"
          style={{ borderRadius: '48% 52% 44% 56% / 52% 44% 56% 48%' }}
        >
          <span>{t('home.photoPlaceholder')}</span>
        </div>
      </div>
    </section>
  );
}
