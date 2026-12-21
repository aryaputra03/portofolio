import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Select } from '@/components/ui/Field';
import {
  deleteAdminNote,
  listAdminNotes,
  restoreAdminNote,
  updateAdminNoteStatus,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { AdminNote, NoteStatus } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

export function NotesAdminPage() {
  const { t } = useLocale();
  const [notes, setNotes] = useState<AdminNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<NoteStatus | ''>('');
  const [showTrashed, setShowTrashed] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await listAdminNotes({
        status: statusFilter || undefined,
        trashed: showTrashed ? 'only' : undefined,
        per_page: 50,
      });
      setNotes(res.data);
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showTrashed, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleQuickStatus = async (id: number, nextStatus: NoteStatus) => {
    setFeedback(null);
    try {
      const res = await updateAdminNoteStatus(id, nextStatus);
      setNotes((prev) => prev.map((n) => (n.id === id ? res.data : n)));
      setFeedback({ kind: 'ok', text: t('admin.common.saved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteAdminNote(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  const handleRestore = async (id: number) => {
    setFeedback(null);
    try {
      await restoreAdminNote(id);
      await load();
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-[28px] font-semibold text-text-primary">
          {t('admin.notes.title')}
        </h1>
        <ButtonLink to="/admin/notes/new" variant="primary">
          {t('admin.notes.newNote')}
        </ButtonLink>
      </div>

      <Card className="flex flex-wrap items-center gap-3 py-3.5">
        <Select
          aria-label={t('admin.notes.status')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as NoteStatus | '')}
          className="w-auto min-w-[140px]"
        >
          <option value="">
            {t('admin.notes.status')}: {t('admin.common.all')}
          </option>
          <option value="draft">{t('admin.statuses.draft')}</option>
          <option value="public">{t('admin.statuses.public')}</option>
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
      ) : notes.length === 0 ? (
        <Card>
          <p className="m-0 text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map((note) => (
            <Card key={note.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Link
                  to={`/admin/notes/${note.id}`}
                  className="font-semibold text-white no-underline hover:underline"
                >
                  {note.translations.en?.title ?? note.slug}
                </Link>
                <Chip>{note.slug}</Chip>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {showTrashed ? (
                  <Button variant="primary" onClick={() => handleRestore(note.id)}>
                    {t('admin.common.restore')}
                  </Button>
                ) : (
                  <>
                    <Select
                      aria-label={`${t('admin.notes.status')} ${note.slug}`}
                      value={note.status}
                      onChange={(e) => handleQuickStatus(note.id, e.target.value as NoteStatus)}
                      className="w-auto py-1.5 text-[12px]"
                    >
                      <option value="draft">{t('admin.statuses.draft')}</option>
                      <option value="public">{t('admin.statuses.public')}</option>
                    </Select>

                    <ButtonLink
                      to={`/admin/notes/${note.id}`}
                      variant="secondary"
                      className="px-3 py-1.5 text-[12px]"
                    >
                      {t('admin.common.edit')}
                    </ButtonLink>

                    {confirmDeleteId === note.id ? (
                      <Button
                        variant="primary"
                        onClick={() => handleDelete(note.id)}
                        className="px-3 py-1.5 text-[12px]"
                      >
                        {t('admin.common.confirmDelete')}
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(note.id)}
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
