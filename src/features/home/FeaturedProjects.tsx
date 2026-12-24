import { Link } from 'react-router-dom';
import { ApiStatusNotice, type ApiNoticeStatus } from '@/components/layout/ApiStatusNotice';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Chip } from '@/components/ui/Chip';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import type { ProjectListItem } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { pickTranslation, safeHttpUrl } from '@/lib/utils/format';

export interface FeaturedProjectsProps {
  projects: ProjectListItem[];
  notice: ApiNoticeStatus;
  onRetry: () => void;
  onDismissNotice: () => void;
}

export function FeaturedProjects({
  projects,
  notice,
  onRetry,
  onDismissNotice,
}: FeaturedProjectsProps) {
  const { locale, t, localizedPath } = useLocale();
  const visible = projects.slice(0, 3);

  return (
    <section className="flex flex-col gap-6 border-b border-border-subtle py-12 sm:py-14">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading index="01">{t('home.featuredHeading')}</SectionHeading>
        <Link
          to={localizedPath('/projects')}
          className="group inline-flex items-center gap-1.5 font-mono text-[12.5px] font-medium text-text-accent no-underline hover:text-white"
        >
          <span>{t('home.viewAllProjects')}</span>
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-150 group-hover:translate-x-1"
          >
            <path d="M5 12h14m-6-6l6 6-6 6" />
          </svg>
        </Link>
      </Reveal>

      <ApiStatusNotice status={notice} onRetry={onRetry} onDismiss={onDismissNotice} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {visible.map((project, index) => {
          const localized = pickTranslation(project.translations, locale);
          if (!localized) {
            return null;
          }

          const isRestricted = project.status === 'restricted';
          const isLead = index === 0 && !isRestricted;
          const isWideThird = index === 2 && visible.length === 3;
          const coverUrl = safeHttpUrl(project.cover_image_url);
          const domainLabel = t(`domains.${project.domain}`);
          const cardIndex = String(index + 1).padStart(2, '0');

          const colSpanClass = isWideThird
            ? 'md:col-span-12'
            : index === 0
              ? 'md:col-span-7 lg:col-span-8'
              : 'md:col-span-5 lg:col-span-4';

          return (
            <Reveal key={project.id} delayMs={index * 60} className={colSpanClass}>
              <SpotlightCard
                variant={isRestricted ? 'restricted' : isLead ? 'highlight' : 'default'}
                className={[
                  'group flex h-full min-w-0 flex-col gap-4',
                  isWideThird ? 'lg:flex-row lg:items-center lg:gap-8' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {/* Preview media / architectural frame */}
                <div
                  className={
                    isWideThird
                      ? 'shrink-0 overflow-hidden rounded-[8px] lg:w-[280px]'
                      : 'w-full overflow-hidden rounded-[8px]'
                  }
                >
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={localized.value.title}
                      loading="lazy"
                      decoding="async"
                      className={[
                        'w-full rounded-[8px] border border-border-card object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]',
                        isLead ? 'aspect-[21/9]' : 'aspect-[16/9]',
                      ].join(' ')}
                    />
                  ) : (
                    <div
                      className={[
                        'flex w-full items-center justify-center gap-2 rounded-[8px] border border-dashed text-center font-mono text-[12px] transition-colors duration-200',
                        isLead
                          ? 'aspect-[21/9] border-border-secondary-btn/40 bg-bg-input/70 text-text-tag group-hover:border-border-secondary-btn/70'
                          : 'aspect-[16/9] border-border-placeholder bg-bg-surface-alt/70 text-text-muted group-hover:border-text-accent/50',
                      ].join(' ')}
                    >
                      {isRestricted ? (
                        <svg
                          aria-hidden="true"
                          width="14"
                          height="14"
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
                      ) : null}
                      <span>
                        {isRestricted
                          ? t('projects.coverAnonymous')
                          : t('projects.coverPlaceholder')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Tag>
                      {isRestricted ? `${domainLabel} · ${t('projects.ndaSuffix')}` : domainLabel}
                    </Tag>
                    <span className="font-mono text-[11px] font-medium text-text-muted tabular-nums">
                      {project.year ? `${cardIndex} · ${project.year}` : cardIndex}
                    </span>
                  </div>

                  <h3
                    className={[
                      'font-heading m-0 font-semibold leading-snug text-text-primary transition-colors group-hover:text-white',
                      isLead ? 'text-[22px]' : 'text-[18px]',
                    ].join(' ')}
                  >
                    {localized.value.title}
                  </h3>

                  <p className="m-0 flex-1 text-[14px] leading-[1.6] text-text-muted">
                    {localized.value.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {project.tech_stack.slice(0, isLead || isWideThird ? 4 : 3).map((tech) => (
                        <Chip key={tech}>{tech}</Chip>
                      ))}
                      {localized.isFallback ? (
                        <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
                      ) : null}
                    </div>

                    {isRestricted ? (
                      <Link
                        to={localizedPath(
                          `/contact?category=nda&project=${encodeURIComponent(project.slug)}`,
                        )}
                        className={buttonClasses('secondary', 'w-full sm:w-auto')}
                      >
                        {t('projects.requestNda')}
                      </Link>
                    ) : (
                      <Link
                        to={localizedPath(`/projects/${encodeURIComponent(project.slug)}`)}
                        className="inline-flex items-center gap-1.5 font-medium text-text-accent no-underline hover:text-white"
                      >
                        <span>{t('projects.viewCaseStudy')}</span>
                        <svg
                          aria-hidden="true"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-transform duration-150 group-hover:translate-x-1"
                        >
                          <path d="M5 12h14m-6-6l6 6-6 6" />
                        </svg>
                      </Link>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
