import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiStatusNotice, type ApiNoticeStatus } from '@/components/layout/ApiStatusNotice';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Chip } from '@/components/ui/Chip';
import { Tag } from '@/components/ui/Tag';
import { CaseStudy } from '@/features/projects/CaseStudy';
import { RestrictedNotice } from '@/features/projects/RestrictedNotice';
import { getProjectBySlug } from '@/lib/api/endpoints/public';
import { ApiError } from '@/lib/api/errors';
import { getStaticProjectBySlug } from '@/lib/api/snapshot';
import type { ProjectDetail } from '@/lib/api/types';
import { isStaticMode } from '@/lib/config/env';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';
import { pickTranslation, safeHttpUrl } from '@/lib/utils/format';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const { locale, t, localizedPath } = useLocale();
  const staticMode = isStaticMode();
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<{
    project: ProjectDetail | null;
    loading: boolean;
    notFound: boolean;
    notice: ApiNoticeStatus;
  }>(() => {
    if (staticMode) {
      const staticProject = slug ? getStaticProjectBySlug(slug) : null;
      return {
        project: staticProject,
        loading: false,
        notFound: !staticProject,
        notice: 'hidden',
      };
    }
    return {
      project: null,
      loading: true,
      notFound: false,
      notice: 'hidden',
    };
  });

  useEffect(() => {
    if (!slug) {
      setState({ project: null, loading: false, notFound: true, notice: 'hidden' });
      return;
    }

    if (staticMode) {
      const staticProject = getStaticProjectBySlug(slug);
      setState({
        project: staticProject,
        loading: false,
        notFound: !staticProject,
        notice: 'hidden',
      });
      return;
    }

    const controller = new AbortController();
    setState({ project: null, loading: true, notFound: false, notice: 'hidden' });

    getProjectBySlug(slug, {
      signal: controller.signal,
      onSlow: () => {
        if (!controller.signal.aborted) {
          setState((prev) => ({ ...prev, notice: 'connecting' }));
        }
      },
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setState({ project: res.data, loading: false, notFound: false, notice: 'hidden' });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        if (err instanceof ApiError && err.code === 'NOT_FOUND') {
          setState({ project: null, loading: false, notFound: true, notice: 'hidden' });
        } else {
          setState({ project: null, loading: false, notFound: false, notice: 'snapshot' });
        }
      });

    return () => controller.abort();
  }, [slug, reloadTick, staticMode]);

  let seoTitle = t('seo.projectsTitle');
  let seoDescription = t('seo.projectsDescription');
  let seoImage: string | null = null;
  if (state.project) {
    if (state.project.status === 'restricted') {
      const restrictedLocalized = pickTranslation(state.project.translations, locale);
      if (restrictedLocalized) {
        const ndaSuffix = /\bnda\b/i.test(restrictedLocalized.value.title)
          ? ''
          : ` (${t('projects.ndaSuffix')})`;
        seoTitle = `${restrictedLocalized.value.title}${ndaSuffix} — ${t('seo.projectSuffix')}`;
        seoDescription =
          restrictedLocalized.value.restricted_summary ?? restrictedLocalized.value.summary;
      }
    } else {
      const publicLocalized = pickTranslation(state.project.translations, locale);
      if (publicLocalized) {
        seoTitle = `${publicLocalized.value.title} — ${t('seo.projectSuffix')}`;
        seoDescription = publicLocalized.value.summary;
      }
      seoImage = state.project.cover_image_url;
    }
  }

  useSeoMeta({
    title: seoTitle,
    description: seoDescription,
    locale,
    path: `/projects/${slug}`,
    ogType: 'article',
    ogImage: seoImage,
    noindex: state.notFound,
  });

  if (state.notFound) {
    return <NotFoundPage />;
  }

  if (state.loading) {
    return (
      <div className="flex flex-col gap-4 py-6">
        <ApiStatusNotice status={state.notice} />
        <p role="status" className="text-text-muted">
          {t('common.loading')}
        </p>
      </div>
    );
  }

  if (!state.project) {
    return (
      <div className="flex flex-col gap-4 py-6">
        <ApiStatusNotice
          status={state.notice === 'hidden' ? 'snapshot' : state.notice}
          onRetry={() => setReloadTick((n) => n + 1)}
        />
        <p className="text-text-muted">{t('projects.loadError')}</p>
        <div>
          <Link to={localizedPath('/projects')} className={buttonClasses('secondary')}>
            {t('common.backProjects')}
          </Link>
        </div>
      </div>
    );
  }

  const project = state.project;

  if (project.status === 'restricted') {
    const localized = pickTranslation(project.translations, locale);
    if (!localized) {
      return <NotFoundPage />;
    }

    return (
      <section className="flex flex-col pb-6">
        <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
          <div
            aria-hidden="true"
            className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
          />
          <div className="relative flex flex-col gap-3">
            <p className="m-0 font-mono text-[12px] text-text-muted">
              <Link to={localizedPath('/projects')} className="no-underline hover:underline">
                {t('projectDetail.breadcrumbRoot')}
              </Link>{' '}
              / <span>{localized.value.title}</span>
            </p>

            <h1 className="font-heading m-0 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-text-primary sm:text-[38px]">
              {localized.value.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Tag>{`${t(`domains.${project.domain}`)} · ${t('projects.ndaSuffix')}`}</Tag>
              {localized.isFallback ? (
                <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
              ) : null}
              {project.year ? <Chip>{project.year}</Chip> : null}
              {project.tech_stack.map((tech) => (
                <Chip key={tech}>{tech}</Chip>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8">
          <RestrictedNotice
            slug={project.slug}
            restrictedSummary={localized.value.restricted_summary}
            fallbackSummary={localized.value.summary}
          />
        </div>
      </section>
    );
  }

  const localized = pickTranslation(project.translations, locale);
  if (!localized) {
    return <NotFoundPage />;
  }

  const repoUrl = safeHttpUrl(project.repo_url);
  const demoUrl = safeHttpUrl(project.demo_url);

  return (
    <section className="flex flex-col pb-6">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-3">
          <p className="m-0 font-mono text-[12px] text-text-muted">
            <Link to={localizedPath('/projects')} className="no-underline hover:underline">
              {t('projectDetail.breadcrumbRoot')}
            </Link>{' '}
            / <span>{localized.value.title}</span>
          </p>

          <h1 className="font-heading m-0 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-text-primary sm:text-[38px]">
            {localized.value.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Tag>{t(`domains.${project.domain}`)}</Tag>
            {localized.isFallback ? (
              <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
            ) : null}
            {project.year ? <Chip>{project.year}</Chip> : null}
            {project.tech_stack.map((tech) => (
              <Chip key={tech}>{tech}</Chip>
            ))}
            {repoUrl ? (
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary', 'min-h-[34px] py-1.5 text-[12px]')}
              >
                {t('projectDetail.repoLink')}
              </a>
            ) : null}
            {demoUrl ? (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary', 'min-h-[34px] py-1.5 text-[12px]')}
              >
                {t('projectDetail.demoLink')}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <CaseStudy
        title={localized.value.title}
        coverImageUrl={project.cover_image_url}
        translation={localized.value}
      />
    </section>
  );
}
