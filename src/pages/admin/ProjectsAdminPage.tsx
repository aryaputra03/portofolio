import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Select } from '@/components/ui/Field';
import { Reveal } from '@/components/ui/Reveal';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
import {
  deleteAdminProject,
  listAdminProjects,
  reorderAdminProjects,
  restoreAdminProject,
  updateAdminProjectStatus,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { AdminProject, ProjectDomain, ProjectStatus } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

export function ProjectsAdminPage() {
  const { t } = useLocale();
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | ''>('');
  const [domainFilter, setDomainFilter] = useState<ProjectDomain | ''>('');
  const [showTrashed, setShowTrashed] = useState(false);
  const [dirtyOrder, setDirtyOrder] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await listAdminProjects({
        status: statusFilter || undefined,
        domain: domainFilter || undefined,
        trashed: showTrashed ? 'only' : undefined,
        per_page: 50,
      });
      setProjects(res.data);
      setDirtyOrder(false);
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, domainFilter, showTrashed, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) {
      return;
    }
    setProjects((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy.map((item, idx) => ({ ...item, sort_order: idx + 1 }));
    });
    setDirtyOrder(true);
  };

  const toggleFeatured = (id: number) => {
    setProjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_featured: !item.is_featured } : item)),
    );
    setDirtyOrder(true);
  };

  const handleSaveOrder = async () => {
    setFeedback(null);
    try {
      await reorderAdminProjects(
        projects.map((p, idx) => ({
          id: p.id,
          sort_order: idx + 1,
          is_featured: p.is_featured,
        })),
      );
      setDirtyOrder(false);
      setFeedback({ kind: 'ok', text: t('admin.projects.orderSaved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleQuickStatus = async (id: number, nextStatus: ProjectStatus) => {
    setFeedback(null);
    try {
      const res = await updateAdminProjectStatus(id, nextStatus);
      setProjects((prev) => prev.map((p) => (p.id === id ? res.data : p)));
      setFeedback({ kind: 'ok', text: t('admin.common.saved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteAdminProject(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleRestore = async (id: number) => {
    setFeedback(null);
    try {
      await restoreAdminProject(id);
      await load();
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const publicCount = projects.filter((p) => p.status === 'public').length;
  const restrictedCount = projects.filter((p) => p.status === 'restricted').length;
  const draftCount = projects.filter((p) => p.status === 'draft').length;
  const featuredCount = projects.filter((p) => p.is_featured).length;

  const stats = [
    { label: t('admin.stats.total'), value: projects.length, dot: 'bg-text-tag' },
    { label: t('admin.statuses.public'), value: publicCount, dot: 'bg-brand-signal' },
    { label: t('admin.statuses.restricted'), value: restrictedCount, dot: 'bg-amber-400' },
    { label: t('admin.statuses.draft'), value: draftCount, dot: 'bg-text-muted' },
    { label: t('admin.stats.featured'), value: featuredCount, dot: 'bg-brand-cobalt' },
  ];

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t('admin.projects.eyebrow')}
        title={t('admin.projects.title')}
        actions={
          <>
            {dirtyOrder && !showTrashed ? (
              <Button variant="secondary" onClick={handleSaveOrder}>
                {t('admin.projects.saveOrder')}
              </Button>
            ) : null}
            <ButtonLink to="/admin/projects/new" variant="primary" className="gap-1.5">
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>{t('admin.projects.newProject')}</span>
            </ButtonLink>
          </>
        }
      />

      {!loading && !showTrashed ? (
        <Reveal>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map((stat) => (
              <SpotlightCard key={stat.label} className="flex flex-col gap-1.5 p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.04em] uppercase text-text-muted">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${stat.dot}`} />
                  <span>{stat.label}</span>
                </div>
                <strong className="font-mono text-[24px] font-semibold tracking-[-0.02em] text-text-primary tabular-nums">
                  {stat.value}
                </strong>
              </SpotlightCard>
            ))}
          </div>
        </Reveal>
      ) : null}

      <Card className="flex flex-wrap items-center gap-3 p-3.5 sm:p-4">
        <Select
          aria-label={t('admin.projects.statusFilter')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | '')}
          className="w-auto min-w-[150px]"
        >
          <option value="">
            {t('admin.projects.statusFilter')}: {t('admin.common.all')}
          </option>
          <option value="draft">{t('admin.statuses.draft')}</option>
          <option value="public">{t('admin.statuses.public')}</option>
          <option value="restricted">{t('admin.statuses.restricted')}</option>
        </Select>

        <Select
          aria-label={t('admin.projects.domainFilter')}
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value as ProjectDomain | '')}
          className="w-auto min-w-[190px]"
        >
          <option value="">
            {t('admin.projects.domainFilter')}: {t('admin.common.all')}
          </option>
          <option value="software-engineering">{t('domains.software-engineering')}</option>
          <option value="data-science">{t('domains.data-science')}</option>
          <option value="control-systems">{t('domains.control-systems')}</option>
        </Select>

        <div className="flex-1" />

        <div className="inline-flex rounded-[8px] border border-border-control bg-bg-input p-0.5">
          <button
            type="button"
            onClick={() => setShowTrashed(false)}
            className={[
              'cursor-pointer rounded-[6px] px-3 py-1.5 text-[12px] font-medium transition-colors',
              !showTrashed
                ? 'bg-bg-surface-alt text-white'
                : 'text-text-muted hover:text-text-primary',
            ].join(' ')}
          >
            {t('admin.common.active')}
          </button>
          <button
            type="button"
            onClick={() => setShowTrashed(true)}
            className={[
              'cursor-pointer rounded-[6px] px-3 py-1.5 text-[12px] font-medium transition-colors',
              showTrashed
                ? 'bg-bg-surface-alt text-white'
                : 'text-text-muted hover:text-text-primary',
            ].join(' ')}
          >
            {t('admin.common.trashed')}
          </button>
        </div>
      </Card>

      {dirtyOrder && !showTrashed ? (
        <AdminFeedbackBanner kind="warn" text={t('admin.projects.dirtyHint')} />
      ) : null}

      {feedback ? <AdminFeedbackBanner kind={feedback.kind} text={feedback.text} /> : null}

      {loading ? (
        <p role="status" className="py-6 font-mono text-[13px] text-text-muted">
          {t('common.loading')}
        </p>
      ) : projects.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="m-0 text-[14px] text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project, index) => (
            <Reveal key={project.id} delayMs={Math.min(index * 45, 240)}>
              <SpotlightCard className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="mt-0.5 hidden rounded-[6px] border border-border-subtle bg-bg-surface-alt px-2 py-1 font-mono text-[11px] font-semibold text-text-muted tabular-nums sm:inline-block">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/projects/${project.id}`}
                        className="font-heading text-[16px] font-semibold tracking-[-0.015em] text-white no-underline hover:text-text-accent"
                      >
                        {project.translations.en?.title ?? project.slug}
                      </Link>
                      <AdminStatusBadge
                        tone={project.status}
                        label={t(`admin.statuses.${project.status}`)}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Tag>{t(`domains.${project.domain}`)}</Tag>
                      <Chip className="font-mono text-[11px]">{project.slug}</Chip>
                      {project.year ? (
                        <span className="font-mono text-[11.5px] text-text-muted tabular-nums">
                          {project.year}
                        </span>
                      ) : null}
                      <span className="font-mono text-[11.5px] text-text-muted tabular-nums">
                        {t('admin.projects.sortOrder')}: {project.sort_order}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {showTrashed ? (
                    <Button variant="primary" onClick={() => handleRestore(project.id)}>
                      {t('admin.common.restore')}
                    </Button>
                  ) : (
                    <>
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-border-subtle bg-bg-input px-2.5 py-1.5 text-[12px] font-medium text-text-nav transition-colors hover:border-border-control">
                        <input
                          type="checkbox"
                          checked={project.is_featured}
                          onChange={() => toggleFeatured(project.id)}
                          className="h-3.5 w-3.5 accent-brand-cobalt"
                        />
                        {t('admin.projects.featured')}
                      </label>

                      <div className="inline-flex rounded-[8px] border border-border-subtle bg-bg-input p-0.5">
                        <Button
                          variant="ghost"
                          disabled={index === 0}
                          onClick={() => moveItem(index, -1)}
                          className="min-h-[30px] px-2.5 py-1 text-[11.5px]"
                        >
                          {t('admin.common.moveUp')}
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={index === projects.length - 1}
                          onClick={() => moveItem(index, 1)}
                          className="min-h-[30px] px-2.5 py-1 text-[11.5px]"
                        >
                          {t('admin.common.moveDown')}
                        </Button>
                      </div>

                      <Select
                        aria-label={`${t('admin.projects.status')} ${project.slug}`}
                        value={project.status}
                        onChange={(e) =>
                          handleQuickStatus(project.id, e.target.value as ProjectStatus)
                        }
                        className="w-auto min-w-[116px] py-1.5 text-[12px]"
                      >
                        <option value="draft">{t('admin.statuses.draft')}</option>
                        <option value="public">{t('admin.statuses.public')}</option>
                        <option value="restricted">{t('admin.statuses.restricted')}</option>
                      </Select>

                      <ButtonLink
                        to={`/admin/projects/${project.id}`}
                        variant="secondary"
                        className="min-h-[34px] px-3 py-1.5 text-[12px]"
                      >
                        {t('admin.common.edit')}
                      </ButtonLink>

                      {confirmDeleteId === project.id ? (
                        <Button
                          variant="primary"
                          onClick={() => handleDelete(project.id)}
                          className="min-h-[34px] px-3 py-1.5 text-[12px]"
                        >
                          {t('admin.common.confirmDelete')}
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(project.id)}
                          className="min-h-[34px] px-3 py-1.5 text-[12px] text-brand-rose hover:border-brand-rose/40"
                        >
                          {t('admin.common.delete')}
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
