import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Select } from '@/components/ui/Field';
import { Tag } from '@/components/ui/Tag';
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

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-[28px] font-semibold text-text-primary">
          {t('admin.projects.title')}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {dirtyOrder && !showTrashed ? (
            <Button variant="secondary" onClick={handleSaveOrder}>
              {t('admin.projects.saveOrder')}
            </Button>
          ) : null}
          <ButtonLink to="/admin/projects/new" variant="primary">
            {t('admin.projects.newProject')}
          </ButtonLink>
        </div>
      </div>

      <Card className="flex flex-wrap items-center gap-3 py-3.5">
        <Select
          aria-label={t('admin.projects.statusFilter')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | '')}
          className="w-auto min-w-[140px]"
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
          className="w-auto min-w-[180px]"
        >
          <option value="">
            {t('admin.projects.domainFilter')}: {t('admin.common.all')}
          </option>
          <option value="software-engineering">{t('domains.software-engineering')}</option>
          <option value="data-science">{t('domains.data-science')}</option>
          <option value="control-systems">{t('domains.control-systems')}</option>
        </Select>

        <Button
          variant={showTrashed ? 'primary' : 'secondary'}
          onClick={() => setShowTrashed((prev) => !prev)}
          className="px-3.5 py-2 text-[12px]"
        >
          {showTrashed ? t('admin.common.trashed') : t('admin.common.active')}
        </Button>
      </Card>

      {feedback ? (
        <div
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={
            feedback.kind === 'err'
              ? 'rounded-[10px] border border-brand-rose/60 bg-bg-surface px-4 py-3 text-[13px] text-brand-rose'
              : 'rounded-[10px] border border-border-secondary-btn/60 bg-bg-surface px-4 py-3 text-[13px] text-text-primary'
          }
        >
          {feedback.text}
        </div>
      ) : null}

      {loading ? (
        <p role="status" className="text-text-muted">
          {t('common.loading')}
        </p>
      ) : projects.length === 0 ? (
        <Card>
          <p className="m-0 text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project, index) => (
            <Card
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/admin/projects/${project.id}`}
                    className="font-semibold text-white no-underline hover:underline"
                  >
                    {project.translations.en?.title ?? project.slug}
                  </Link>
                  <Tag>{t(`domains.${project.domain}`)}</Tag>
                  <Chip>{project.slug}</Chip>
                </div>
                <span className="text-[12px] text-text-muted">
                  {t('admin.projects.sortOrder')}: {project.sort_order}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {showTrashed ? (
                  <Button variant="primary" onClick={() => handleRestore(project.id)}>
                    {t('admin.common.restore')}
                  </Button>
                ) : (
                  <>
                    <label className="flex cursor-pointer items-center gap-1.5 pr-2 text-[12px] text-text-nav">
                      <input
                        type="checkbox"
                        checked={project.is_featured}
                        onChange={() => toggleFeatured(project.id)}
                        className="h-3.5 w-3.5 accent-brand-cobalt"
                      />
                      {t('admin.projects.featured')}
                    </label>

                    <Button
                      variant="ghost"
                      disabled={index === 0}
                      onClick={() => moveItem(index, -1)}
                      className="px-2.5 py-1.5 text-[12px]"
                    >
                      {t('admin.common.moveUp')}
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={index === projects.length - 1}
                      onClick={() => moveItem(index, 1)}
                      className="px-2.5 py-1.5 text-[12px]"
                    >
                      {t('admin.common.moveDown')}
                    </Button>

                    <Select
                      aria-label={`${t('admin.projects.status')} ${project.slug}`}
                      value={project.status}
                      onChange={(e) =>
                        handleQuickStatus(project.id, e.target.value as ProjectStatus)
                      }
                      className="w-auto py-1.5 text-[12px]"
                    >
                      <option value="draft">{t('admin.statuses.draft')}</option>
                      <option value="public">{t('admin.statuses.public')}</option>
                      <option value="restricted">{t('admin.statuses.restricted')}</option>
                    </Select>

                    <ButtonLink
                      to={`/admin/projects/${project.id}`}
                      variant="secondary"
                      className="px-3 py-1.5 text-[12px]"
                    >
                      {t('admin.common.edit')}
                    </ButtonLink>

                    {confirmDeleteId === project.id ? (
                      <Button
                        variant="primary"
                        onClick={() => handleDelete(project.id)}
                        className="px-3 py-1.5 text-[12px]"
                      >
                        {t('admin.common.confirmDelete')}
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(project.id)}
                        className="px-3 py-1.5 text-[12px] text-brand-rose"
                      >
                        {t('admin.common.delete')}
                      </Button>
                    )}
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
