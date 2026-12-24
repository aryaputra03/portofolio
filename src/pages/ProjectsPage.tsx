import { useSearchParams } from 'react-router-dom';
import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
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
    <section className="flex flex-col gap-6 pb-8">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-3">
          <Tag>{t('projects.eyebrow')}</Tag>
          <h1 className="font-heading m-0 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[42px]">
            {t('projects.heading')}
          </h1>
        </div>
      </div>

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
          {projectsState.data.map((project, index) => (
            <Reveal key={project.id} delayMs={Math.min(index, 5) * 50} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      )}

      <p className="m-0 pt-2 font-mono text-[12px] text-text-muted">{t('projects.legend')}</p>
    </section>
  );
}
