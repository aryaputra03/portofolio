import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Select } from '@/components/ui/Field';
import { Reveal } from '@/components/ui/Reveal';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
import {
  deleteAdminNote,
  listAdminNotes,
  restoreAdminNote,
  updateAdminNoteStatus,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { AdminNote, NoteStatus } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { formatPublishedDate } from '@/lib/utils/format';

export function NotesAdminPage() {
  const { locale, t } = useLocale();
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

  const publicCount = notes.filter((n) => n.status === 'public').length;
  const draftCount = notes.filter((n) => n.status === 'draft').length;

  const stats = [
    { label: t('admin.stats.total'), value: notes.length, dot: 'bg-text-tag' },
    { label: t('admin.statuses.public'), value: publicCount, dot: 'bg-brand-signal' },
    { label: t('admin.statuses.draft'), value: draftCount, dot: 'bg-text-muted' },
  ];

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t('admin.notes.eyebrow')}
        title={t('admin.notes.title')}
        actions={
          <ButtonLink to="/admin/notes/new" variant="primary" className="gap-1.5">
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
            <span>{t('admin.notes.newNote')}</span>
          </ButtonLink>
        }
      />

      {!loading && !showTrashed ? (
        <Reveal>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
          aria-label={t('admin.notes.status')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as NoteStatus | '')}
          className="w-auto min-w-[150px]"
        >
          <option value="">
            {t('admin.notes.status')}: {t('admin.common.all')}
          </option>
          <option value="draft">{t('admin.statuses.draft')}</option>
          <option value="public">{t('admin.statuses.public')}</option>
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

      {feedback ? <AdminFeedbackBanner kind={feedback.kind} text={feedback.text} /> : null}

      {loading ? (
        <p role="status" className="py-6 font-mono text-[13px] text-text-muted">
          {t('common.loading')}
        </p>
      ) : notes.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="m-0 text-[14px] text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map((note, index) => (
            <Reveal key={note.id} delayMs={Math.min(index * 45, 240)}>
              <SpotlightCard className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="mt-0.5 hidden rounded-[6px] border border-border-subtle bg-bg-surface-alt px-2 py-1 font-mono text-[11px] font-semibold text-text-muted tabular-nums sm:inline-block">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/notes/${note.id}`}
                        className="font-heading text-[16px] font-semibold tracking-[-0.015em] text-white no-underline hover:text-text-accent"
                      >
                        {note.translations.en?.title ?? note.slug}
                      </Link>
                      <AdminStatusBadge
                        tone={note.status}
                        label={t(`admin.statuses.${note.status}`)}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Chip className="font-mono text-[11px]">{note.slug}</Chip>
                      {note.tags.slice(0, 4).map((tag) => (
                        <Chip key={tag}>{tag}</Chip>
                      ))}
                      {note.published_at ? (
                        <span className="font-mono text-[11.5px] text-text-muted tabular-nums">
                          {formatPublishedDate(note.published_at, locale)}
                        </span>
                      ) : null}
                    </div>
                  </div>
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
                        className="w-auto min-w-[116px] py-1.5 text-[12px]"
                      >
                        <option value="draft">{t('admin.statuses.draft')}</option>
                        <option value="public">{t('admin.statuses.public')}</option>
                      </Select>

                      <ButtonLink
                        to={`/admin/notes/${note.id}`}
                        variant="secondary"
                        className="min-h-[34px] px-3 py-1.5 text-[12px]"
                      >
                        {t('admin.common.edit')}
                      </ButtonLink>

                      {confirmDeleteId === note.id ? (
                        <Button
                          variant="primary"
                          onClick={() => handleDelete(note.id)}
                          className="min-h-[34px] px-3 py-1.5 text-[12px]"
                        >
                          {t('admin.common.confirmDelete')}
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(note.id)}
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
