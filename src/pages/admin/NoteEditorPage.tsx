import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
import { NoteEditorForm } from '@/features/admin/notes/NoteEditorForm';
import { createAdminNote, getAdminNote, updateAdminNote } from '@/lib/api/endpoints/admin';
import { ApiError, translateApiError } from '@/lib/api/errors';
import type { AdminNote, AdminNoteSaveRequest } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

export function NoteEditorPage() {
  const { id } = useParams();
  const isNew = !id;
  const noteId = id ? Number.parseInt(id, 10) : 0;
  const navigate = useNavigate();
  const { t } = useLocale();

  const [initial, setInitial] = useState<AdminNote | null>(null);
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
    getAdminNote(noteId, { signal: controller.signal })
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
  }, [isNew, noteId, t]);

  const handleSubmit = async (payload: AdminNoteSaveRequest) => {
    setSaving(true);
    setErrorMessage(null);
    setFieldErrors({});
    try {
      if (isNew) {
        await createAdminNote(payload);
      } else {
        await updateAdminNote(noteId, payload);
      }
      navigate('/admin/notes');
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
        eyebrow={t('admin.notes.eyebrow')}
        title={isNew ? t('admin.notes.newNote') : t('admin.notes.editNote')}
        backTo="/admin/notes"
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
        <NoteEditorForm
          key={initial?.id ?? 'new'}
          initial={initial}
          saving={saving}
          errorMessage={errorMessage}
          fieldErrors={fieldErrors}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/notes')}
        />
      )}
    </section>
  );
}
