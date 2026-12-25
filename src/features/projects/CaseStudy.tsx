import { useEffect, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MarkdownView } from '@/components/ui/MarkdownView';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import type { ProjectPublicTranslation } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { safeHttpUrl } from '@/lib/utils/format';

export interface CaseStudyProps {
  title: string;
  coverImageUrl: string | null;
  translation: ProjectPublicTranslation;
}

const SECTION_IDS = ['context', 'architecture', 'tradeoffs', 'results'] as const;
type SectionId = (typeof SECTION_IDS)[number];

export function CaseStudy({ title, coverImageUrl, translation }: CaseStudyProps) {
  const { t, localizedPath } = useLocale();
  const coverUrl = safeHttpUrl(coverImageUrl);
  const visibleSections = SECTION_IDS.filter((id) => {
    if (id === 'results') {
      return Boolean(translation.results?.trim()) || translation.metrics.length > 0;
    }
    return Boolean(translation[id]?.trim());
  });
  const sectionKey = visibleSections.join(',');
  const [activeSection, setActiveSection] = useState<SectionId>(visibleSections[0] ?? 'context');

  // Scroll-spy for the sticky Case Study TOC.
  useEffect(() => {
    const ids = sectionKey ? (sectionKey.split(',') as SectionId[]) : [];
    if (typeof IntersectionObserver === 'undefined' || ids.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id && ids.includes(visible.target.id as SectionId)) {
          setActiveSection(visible.target.id as SectionId);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );

    for (const id of ids) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [sectionKey]);

  return (
    <div className="grid grid-cols-1 gap-8 pt-8 lg:grid-cols-[220px_1fr] lg:gap-10">
      <aside className="self-start lg:sticky lg:top-24">
        <Card className="flex flex-col gap-3 p-4">
          <strong className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase text-text-muted">
            {t('projectDetail.tocTitle')}
          </strong>
          <nav aria-label={t('projectDetail.tocTitle')} className="flex flex-col gap-1 text-[13px]">
            {visibleSections.map((id, idx) => {
              const isActive = activeSection === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setActiveSection(id)}
                  className={[
                    'flex items-center gap-2 rounded-[6px] border-l-2 px-2.5 py-1.5 no-underline transition-colors duration-150',
                    isActive
                      ? 'border-brand-cobalt bg-bg-surface-alt font-medium text-white'
                      : 'border-transparent text-text-nav hover:bg-bg-surface-alt/50 hover:text-white',
                  ].join(' ')}
                >
                  <span className="font-mono text-[10.5px] text-text-muted tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{t(`projectDetail.sections.${id}`)}</span>
                </a>
              );
            })}
          </nav>
        </Card>
      </aside>

      <article className="flex min-w-0 flex-col gap-8">
        <Reveal>
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={title}
              decoding="async"
              loading="lazy"
              className="aspect-video max-h-[380px] w-full rounded-[12px] border border-border-card object-cover"
            />
          ) : (
            <div className="flex h-[220px] items-center justify-center rounded-[12px] border border-dashed border-border-placeholder bg-bg-surface-alt/70 font-mono text-[12.5px] text-text-muted sm:h-[260px]">
              {t('projectDetail.diagramPlaceholder')}
            </div>
          )}
        </Reveal>

        {translation.context?.trim() ? (
          <Reveal>
            <section id="context" className="flex scroll-mt-24 flex-col gap-3">
              <SectionHeading index="01">{t('projectDetail.sections.context')}</SectionHeading>
              <Card className="p-6">
                <MarkdownView content={translation.context} />
              </Card>
            </section>
          </Reveal>
        ) : null}

        {translation.architecture?.trim() ? (
          <Reveal>
            <section id="architecture" className="flex scroll-mt-24 flex-col gap-3">
              <SectionHeading index="02">{t('projectDetail.sections.architecture')}</SectionHeading>
              <Card className="p-6">
                <MarkdownView content={translation.architecture} />
              </Card>
            </section>
          </Reveal>
        ) : null}

        {translation.tradeoffs?.trim() ? (
          <Reveal>
            <section id="tradeoffs" className="flex scroll-mt-24 flex-col gap-3">
              <SectionHeading index="03">{t('projectDetail.sections.tradeoffs')}</SectionHeading>
              <Card className="p-6">
                <MarkdownView content={translation.tradeoffs} />
              </Card>
            </section>
          </Reveal>
        ) : null}

        {translation.results?.trim() || translation.metrics.length > 0 ? (
          <Reveal>
            <section id="results" className="flex scroll-mt-24 flex-col gap-4">
              <SectionHeading index="04">{t('projectDetail.sections.results')}</SectionHeading>
              {translation.metrics.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {translation.metrics.map((metric) => (
                    <SpotlightCard
                      key={`${metric.label}-${metric.value}`}
                      variant="highlight"
                      className="flex flex-col gap-1.5"
                    >
                      <strong className="font-mono text-[26px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                        {metric.value}
                      </strong>
                      <span className="text-[13px] text-text-muted">{metric.label}</span>
                    </SpotlightCard>
                  ))}
                </div>
              ) : null}
              {translation.results?.trim() ? (
                <Card className="p-6">
                  <MarkdownView content={translation.results} />
                </Card>
              ) : null}
            </section>
          </Reveal>
        ) : null}

        <Reveal>
          <SpotlightCard
            interactive={false}
            className="flex flex-col items-center gap-4 px-6 py-9 text-center"
          >
            <div
              aria-hidden="true"
              className="bg-swiss-grid pointer-events-none absolute inset-0 opacity-50 mask-[radial-gradient(ellipse_70%_90%_at_50%_50%,#000_20%,transparent_100%)]"
            />
            <div className="relative flex flex-col items-center gap-4">
              <h2 className="font-heading m-0 text-[22px] font-semibold text-text-primary sm:text-[26px]">
                {t('projectDetail.ctaHeading')}
              </h2>
              <ButtonLink to={localizedPath('/contact')} variant="primary">
                {t('projectDetail.ctaButton')}
              </ButtonLink>
            </div>
          </SpotlightCard>
        </Reveal>
      </article>
    </div>
  );
}
