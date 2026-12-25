import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
import { ProjectEditorForm } from '@/features/admin/projects/ProjectEditorForm';
import { createAdminProject, getAdminProject, updateAdminProject } from '@/lib/api/endpoints/admin';
import { ApiError, translateApiError } from '@/lib/api/errors';
import type { AdminProject, AdminProjectSaveRequest } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

export function ProjectEditorPage() {
  const { id } = useParams();
  const isNew = !id;
  const projectId = id ? Number.parseInt(id, 10) : 0;
  const navigate = useNavigate();
  const { t } = useLocale();

  const [initial, setInitial] = useState<AdminProject | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (isNew) {
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    getAdminProject(projectId, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          setInitial(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setErrorMessage(translateApiError(err, t));
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isNew, projectId, t]);

  const handleSubmit = async (payload: AdminProjectSaveRequest) => {
    setSaving(true);
    setErrorMessage(null);
    setFieldErrors({});
    try {
      if (isNew) {
        await createAdminProject(payload);
      } else {
        await updateAdminProject(projectId, payload);
      }
      navigate('/admin/projects');
    } catch (err) {
      setSaving(false);
      setErrorMessage(translateApiError(err, t));
      if (err instanceof ApiError && err.details) {
        setFieldErrors(err.details);
      }
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t('admin.projects.eyebrow')}
        title={isNew ? t('admin.projects.newProject') : t('admin.projects.editProject')}
        backTo="/admin/projects"
        backLabel={t('admin.common.backToList')}
        badge={
          initial ? (
            <AdminStatusBadge tone={initial.status} label={t(`admin.statuses.${initial.status}`)} />
          ) : null
        }
      />

      {loading ? (
        <p role="status" className="py-6 font-mono text-[13px] text-text-muted">
          {t('common.loading')}
        </p>
      ) : (
        <ProjectEditorForm
          key={initial?.id ?? 'new'}
          initial={initial}
          saving={saving}
          errorMessage={errorMessage}
          fieldErrors={fieldErrors}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/projects')}
        />
      )}
    </section>
  );
}
