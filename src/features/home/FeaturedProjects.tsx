import { Link } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/Tag';
import type { ApiNoticeStatus } from '@/components/layout/ApiStatusNotice';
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
    <section className="flex flex-col gap-4 border-b border-border-subtle py-10">
      <SectionHeading>{t('home.featuredHeading')}</SectionHeading>

      <ApiStatusNotice status={notice} onRetry={onRetry} onDismiss={onDismissNotice} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visible.map((project, index) => {
          const localized = pickTranslation(project.translations, locale);
          if (!localized) {
            return null;
          }

          const isRestricted = project.status === 'restricted';
          const isHighlight = index === 0 && !isRestricted;
          const coverUrl = safeHttpUrl(project.cover_image_url);
          const domainLabel = t(`domains.${project.domain}`);

          return (
            <Card
              key={project.id}
              variant={isRestricted ? 'restricted' : isHighlight ? 'highlight' : 'default'}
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
                <div
                  className={
                    isHighlight
                      ? 'flex h-[110px] items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-white/50 bg-white/15 text-center text-[13px] text-white'
                      : 'flex h-[110px] items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-border-placeholder bg-bg-surface-alt text-center text-[13px] text-text-muted'
                  }
                >
                  {isRestricted ? t('projects.coverAnonymous') : t('projects.coverPlaceholder')}
                </div>
              )}

              <Tag>
                {isRestricted ? `${domainLabel} · ${t('projects.ndaSuffix')}` : domainLabel}
              </Tag>

              <h3 className="m-0 text-[16px] font-semibold text-white">{localized.value.title}</h3>

              <p
                className={
                  isHighlight
                    ? 'm-0 flex-1 text-[13px] text-white/95'
                    : 'm-0 flex-1 text-[13px] text-text-muted'
                }
              >
                {localized.value.summary}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {project.tech_stack.slice(0, 3).map((tech) => (
                  <Chip key={tech}>{tech}</Chip>
                ))}
                {localized.isFallback ? (
                  <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
                ) : null}
              </div>

              <div className="pt-1">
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
                    className={
                      isHighlight
                        ? 'font-medium text-white underline underline-offset-4 hover:text-white'
                        : 'font-medium underline underline-offset-4'
                    }
                  >
                    {t('projects.viewCaseStudy')}
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <p className="m-0 pt-1">
        <Link to={localizedPath('/projects')} className="font-medium underline underline-offset-4">
          {t('home.viewAllProjects')}
        </Link>
      </p>
    </section>
  );
}
