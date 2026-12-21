import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MarkdownView } from '@/components/ui/MarkdownView';
import type { ProjectPublicTranslation } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { safeHttpUrl } from '@/lib/utils/format';

export interface CaseStudyProps {
  title: string;
  coverImageUrl: string | null;
  translation: ProjectPublicTranslation;
}

export function CaseStudy({ title, coverImageUrl, translation }: CaseStudyProps) {
  const { t, localizedPath } = useLocale();
  const coverUrl = safeHttpUrl(coverImageUrl);

  return (
    <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-[200px_1fr] lg:gap-10">
      <aside className="self-start">
        <Card className="flex flex-col gap-3">
          <strong className="text-text-primary">{t('projectDetail.tocTitle')}</strong>
          <nav aria-label={t('projectDetail.tocTitle')} className="flex flex-col gap-2 text-[13px]">
            <a href="#context" className="no-underline hover:underline">
              {t('projectDetail.sections.context')}
            </a>
            <a href="#architecture" className="no-underline hover:underline">
              {t('projectDetail.sections.architecture')}
            </a>
            <a href="#tradeoffs" className="no-underline hover:underline">
              {t('projectDetail.sections.tradeoffs')}
            </a>
            <a href="#results" className="no-underline hover:underline">
              {t('projectDetail.sections.results')}
            </a>
          </nav>
        </Card>
      </aside>

      <article className="flex min-w-0 flex-col gap-7">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={title}
            decoding="async"
            loading="lazy"
            className="aspect-video max-h-[360px] w-full rounded-[10px] border border-border-card object-cover"
          />
        ) : (
          <div className="flex h-[220px] items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-border-placeholder bg-bg-surface-alt text-text-muted sm:h-[240px]">
            {t('projectDetail.diagramPlaceholder')}
          </div>
        )}

        <section id="context" className="flex scroll-mt-6 flex-col gap-3">
          <SectionHeading>{t('projectDetail.sections.context')}</SectionHeading>
          <Card>
            <MarkdownView content={translation.context ?? ''} />
          </Card>
        </section>

        <section id="architecture" className="flex scroll-mt-6 flex-col gap-3">
          <SectionHeading>{t('projectDetail.sections.architecture')}</SectionHeading>
          <Card>
            <MarkdownView content={translation.architecture ?? ''} />
          </Card>
        </section>

        <section id="tradeoffs" className="flex scroll-mt-6 flex-col gap-3">
          <SectionHeading>{t('projectDetail.sections.tradeoffs')}</SectionHeading>
          <Card>
            <MarkdownView content={translation.tradeoffs ?? ''} />
          </Card>
        </section>

        <section id="results" className="flex scroll-mt-6 flex-col gap-4">
          <SectionHeading>{t('projectDetail.sections.results')}</SectionHeading>
          {translation.metrics.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {translation.metrics.map((metric) => (
                <Card key={`${metric.label}-${metric.value}`} className="flex flex-col gap-1">
                  <strong className="text-[24px] font-semibold text-white">{metric.value}</strong>
                  <span className="text-[13px] text-text-muted">{metric.label}</span>
                </Card>
              ))}
            </div>
          ) : null}
          {translation.results ? (
            <Card>
              <MarkdownView content={translation.results} />
            </Card>
          ) : null}
        </section>

        <Card className="flex flex-col items-center gap-4 px-6 py-7 text-center">
          <SectionHeading className="justify-center">
            {t('projectDetail.ctaHeading')}
          </SectionHeading>
          <ButtonLink to={localizedPath('/contact')} variant="primary">
            {t('projectDetail.ctaButton')}
          </ButtonLink>
        </Card>
      </article>
    </div>
  );
}
