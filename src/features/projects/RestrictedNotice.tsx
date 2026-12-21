import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Card } from '@/components/ui/Card';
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
    <Card variant="restricted" className="flex flex-col gap-4 py-7">
      <Tag>{t('projectDetail.restrictedBadge')}</Tag>
      <h2 className="m-0 text-[20px] font-semibold text-text-primary">
        {t('projectDetail.restrictedTitle')}
      </h2>
      <p className="m-0 max-w-2xl leading-relaxed text-text-primary">
        {restrictedSummary && restrictedSummary.trim() !== '' ? restrictedSummary : fallbackSummary}
      </p>
      <p className="m-0 max-w-2xl text-[13px] text-text-muted">
        {t('projectDetail.restrictedNote')}
      </p>
      <div className="pt-1">
        <Link
          to={localizedPath(`/contact?category=nda&project=${encodeURIComponent(slug)}`)}
          className={buttonClasses('primary')}
        >
          {t('projects.requestNda')}
        </Link>
      </div>
    </Card>
  );
}
