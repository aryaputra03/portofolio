import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { useLocale } from '@/lib/i18n/useLocale';

export interface RestrictedNoticeProps {
  slug: string;
  restrictedSummary: string | null;
  fallbackSummary: string;
}

export function RestrictedNotice({
  slug,
  restrictedSummary,
  fallbackSummary,
}: RestrictedNoticeProps) {
  const { t, localizedPath } = useLocale();

  return (
    <SpotlightCard
      variant="restricted"
      interactive={false}
      className="flex flex-col gap-4 p-7 sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-dashed border-border-placeholder bg-bg-surface-alt text-text-tag">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 018 0v4" />
          </svg>
        </span>
        <Tag>{t('projectDetail.restrictedBadge')}</Tag>
      </div>
      <h2 className="font-heading m-0 text-[22px] font-semibold text-text-primary">
        {t('projectDetail.restrictedTitle')}
      </h2>
      <p className="m-0 max-w-2xl text-[15px] leading-[1.65] text-text-primary">
        {restrictedSummary && restrictedSummary.trim() !== '' ? restrictedSummary : fallbackSummary}
      </p>
      <p className="m-0 max-w-2xl text-[13.5px] leading-relaxed text-text-muted">
        {t('projectDetail.restrictedNote')}
      </p>
      <div className="pt-2">
        <Link
          to={localizedPath(`/contact?category=nda&project=${encodeURIComponent(slug)}`)}
          className={buttonClasses('primary')}
        >
          {t('projects.requestNda')}
        </Link>
      </div>
    </SpotlightCard>
  );
}
