import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/Tag';
import { useLocale } from '@/lib/i18n/useLocale';

export interface ShellPageProps {
  pageKey:
    | 'home'
    | 'projects'
    | 'projectDetail'
    | 'notes'
    | 'noteDetail'
    | 'contact'
    | 'privacy'
    | 'lab'
    | 'admin';
}

export function ShellPage({ pageKey }: ShellPageProps) {
  const { t } = useLocale();

  return (
    <section className="flex flex-col gap-5 border-b border-border-subtle pb-10">
      <Tag>{t(`pages.${pageKey}.eyebrow`)}</Tag>
      <h1 className="m-0 text-[34px] font-semibold leading-[1.15] text-text-primary sm:text-[38px]">
        {t(`pages.${pageKey}.title`)}
      </h1>
      <p className="m-0 max-w-2xl text-text-muted">{t(`pages.${pageKey}.description`)}</p>
      <Card className="mt-2">
        <SectionHeading className="mb-3">{t(`pages.${pageKey}.title`)}</SectionHeading>
        <p className="m-0 text-text-muted">{t('common.phaseNotice')}</p>
      </Card>
    </section>
  );
}
