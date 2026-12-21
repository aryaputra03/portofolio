import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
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
    <Card
      variant={isRestricted ? 'restricted' : 'default'}
      className="flex min-w-0 flex-col gap-2.5"
    >
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={localized.value.title}
          loading="lazy"
          className="h-[110px] w-full rounded-[10px] object-cover"
        />
      ) : (
        <div className="flex h-[110px] items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-border-placeholder bg-bg-surface-alt text-center text-[13px] text-text-muted">
          {isRestricted ? t('projects.coverAnonymous') : t('projects.coverPlaceholder')}
        </div>
      )}

      <Tag>{isRestricted ? `${domainLabel} · ${t('projects.ndaSuffix')}` : domainLabel}</Tag>

      <h3 className="m-0 text-[16px] font-semibold text-text-primary">{localized.value.title}</h3>

      <p className="m-0 flex-1 text-[13px] text-text-muted">{localized.value.summary}</p>

      <div className="flex flex-wrap items-center gap-2">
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
            className={buttonClasses('secondary')}
          >
            {t('projects.requestNda')}
          </Link>
        ) : (
          <Link
            to={localizedPath(`/projects/${encodeURIComponent(project.slug)}`)}
            className="font-medium underline underline-offset-4"
          >
            {t('projects.viewCaseStudy')}
          </Link>
        )}
      </div>
    </Card>
  );
}
