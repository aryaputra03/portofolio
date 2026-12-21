import { useSearchParams } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/Tag';
import { DomainFilter } from '@/features/projects/DomainFilter';
import { ProjectCard } from '@/features/projects/ProjectCard';
import type { ProjectDomain } from '@/lib/api/types';
import { useProjectsData } from '@/lib/api/usePublicData';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

const VALID_DOMAINS = new Set<ProjectDomain>([
  'software-engineering',
  'data-science',
  'control-systems',
]);

function parseDomainParam(raw: string | null): ProjectDomain | 'all' {
  if (raw && VALID_DOMAINS.has(raw as ProjectDomain)) {
    return raw as ProjectDomain;
  }
  return 'all';
}

export function ProjectsPage() {
  const { locale, t } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeDomain = parseDomainParam(searchParams.get('domain'));

  useSeoMeta({
    title: t('seo.projectsTitle'),
    description: t('seo.projectsDescription'),
    locale,
    path: '/projects',
  });

  const projectsState = useProjectsData({
    domain: activeDomain === 'all' ? undefined : activeDomain,
  });

  const handleDomainChange = (next: ProjectDomain | 'all') => {
    const params = new URLSearchParams(searchParams);
    if (next === 'all') {
      params.delete('domain');
    } else {
      params.set('domain', next);
    }
    setSearchParams(params, { replace: false });
  };

  return (
    <section className="flex flex-col gap-5 pb-6">
      <Tag>{t('projects.eyebrow')}</Tag>
      <h1 className="m-0 text-[32px] font-semibold leading-[1.15] text-text-primary sm:text-[36px]">
        {t('projects.heading')}
      </h1>

      <DomainFilter active={activeDomain} onChange={handleDomainChange} />

      <ApiStatusNotice
        status={projectsState.notice}
        onRetry={projectsState.retry}
        onDismiss={projectsState.dismissNotice}
      />

      {projectsState.data.length === 0 ? (
        <Card>
          <SectionHeading className="mb-2">{t('projects.heading')}</SectionHeading>
          <p className="m-0 text-text-muted">
            {projectsState.loading ? t('common.loading') : t('projects.empty')}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projectsState.data.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <p className="m-0 pt-2 text-[13px] text-text-muted">{t('projects.legend')}</p>
    </section>
  );
}
