import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Chip } from '@/components/ui/Chip';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import type { ProjectListItem } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { pickTranslation, safeHttpUrl } from '@/lib/utils/format';

export interface ProjectCardProps {
  project: ProjectListItem;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { locale, t, localizedPath } = useLocale();
  const localized = pickTranslation(project.translations, locale);
  if (!localized) {
    return null;
  }

  const isRestricted = project.status === 'restricted';
  const coverUrl = safeHttpUrl(project.cover_image_url);
  const domainLabel = t(`domains.${project.domain}`);

  return (
    <SpotlightCard
      variant={isRestricted ? 'restricted' : 'default'}
      className="group flex h-full min-w-0 flex-col gap-3.5"
    >
      <div className="overflow-hidden rounded-[8px]">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={localized.value.title}
            loading="lazy"
            decoding="async"
            className="aspect-[16/9] w-full rounded-[8px] border border-border-card object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center gap-2 rounded-[8px] border border-dashed border-border-placeholder bg-bg-surface-alt/70 text-center font-mono text-[12px] text-text-muted transition-colors duration-200 group-hover:border-text-accent/50">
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
              {isRestricted ? t('projects.coverAnonymous') : t('projects.coverPlaceholder')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tag>{isRestricted ? `${domainLabel} · ${t('projects.ndaSuffix')}` : domainLabel}</Tag>
        {project.year ? (
          <span className="font-mono text-[11px] font-medium text-text-muted tabular-nums">
            {project.year}
          </span>
        ) : null}
      </div>

      <h3 className="font-heading m-0 text-[18px] font-semibold leading-snug text-text-primary transition-colors group-hover:text-white">
        {localized.value.title}
      </h3>

      <p className="m-0 flex-1 text-[14px] leading-[1.6] text-text-muted">
        {localized.value.summary}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {project.tech_stack.slice(0, 4).map((tech) => (
          <Chip key={tech}>{tech}</Chip>
        ))}
        {localized.isFallback ? (
          <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        {isRestricted ? (
          <Link
            to={localizedPath(`/contact?category=nda&project=${encodeURIComponent(project.slug)}`)}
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
    </SpotlightCard>
  );
}
