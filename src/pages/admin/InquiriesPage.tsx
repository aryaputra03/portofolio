import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Tag } from '@/components/ui/Tag';
import {
  deleteAdminInquiry,
  listAdminInquiries,
  updateAdminInquiry,
} from '@/lib/api/endpoints/admin';
import { translateApiError } from '@/lib/api/errors';
import type { AdminInquiry, InquiryCategory, InquiryStatus } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { formatPublishedDate } from '@/lib/utils/format';

export function InquiriesPage() {
  const { locale, t } = useLocale();
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<InquiryCategory | ''>('');
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const [editStatus, setEditStatus] = useState<InquiryStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listAdminInquiries({
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
        q: searchQuery.trim() || undefined,
        per_page: 50,
      });
      setInquiries(res.data);
      setSelectedId((prev) =>
        prev && res.data.some((i) => i.id === prev) ? prev : (res.data[0]?.id ?? null),
      );
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, searchQuery, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const selected = inquiries.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status);
      setEditNotes(selected.internal_notes ?? '');
      setConfirmDeleteId(null);
    }
  }, [selected]);

  const handleSave = async () => {
    if (!selected) {
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const res = await updateAdminInquiry(selected.id, {
        status: editStatus,
        internal_notes: editNotes.trim() || null,
      });
      setInquiries((prev) => prev.map((item) => (item.id === selected.id ? res.data : item)));
      setFeedback({ kind: 'ok', text: t('admin.common.saved') });
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteAdminInquiry(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setFeedback({ kind: 'err', text: translateApiError(err, t) });
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <h1 className="m-0 text-[28px] font-semibold text-text-primary">
        {t('admin.inquiries.title')}
      </h1>

      <Card className="flex flex-wrap items-center gap-3 py-3.5">
        <Input
          aria-label={t('admin.inquiries.searchPlaceholder')}
          placeholder={t('admin.inquiries.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-64"
        />

        <Select
          aria-label={t('admin.inquiries.categoryFilterAria')}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as InquiryCategory | '')}
          className="w-auto min-w-[140px]"
        >
          <option value="">
            {t('admin.inquiries.categoryFilter')}: {t('admin.common.all')}
          </option>
          <option value="hiring">{t('contact.categories.hiring')}</option>
          <option value="freelance">{t('contact.categories.freelance')}</option>
          <option value="nda">{t('contact.categories.nda')}</option>
        </Select>

        <Select
          aria-label={t('admin.inquiries.statusFilterAria')}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as InquiryStatus | '')}
          className="w-auto min-w-[140px]"
        >
          <option value="">
            {t('admin.inquiries.statusFilter')}: {t('admin.common.all')}
          </option>
          <option value="new">{t('admin.statuses.new')}</option>
          <option value="replied">{t('admin.statuses.replied')}</option>
          <option value="scheduled">{t('admin.statuses.scheduled')}</option>
          <option value="archived">{t('admin.statuses.archived')}</option>
        </Select>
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
      ) : inquiries.length === 0 ? (
        <Card>
          <p className="m-0 text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.3fr]">
          <div className="flex flex-col gap-2.5">
            {inquiries.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={[
                    'flex w-full cursor-pointer flex-col gap-1.5 rounded-[10px] border p-4 text-left transition-colors',
                    isSelected
                      ? 'border-border-secondary-btn bg-bg-surface-alt'
                      : 'border-border-card bg-bg-surface hover:bg-bg-surface-alt/70',
                  ].join(' ')}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-text-primary">{item.name}</strong>
                    <span className="text-[12px] text-text-muted">
                      {formatPublishedDate(item.created_at, locale)}
                    </span>
                  </div>
                  <span className="text-[13px] text-text-muted">{item.email}</span>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Tag>{t(`contact.categories.${item.category}`)}</Tag>
                    <Chip>{t(`admin.statuses.${item.status}`)}</Chip>
                  </div>
                </button>
              );
            })}
          </div>

          <Card className="flex h-fit flex-col gap-4">
            {!selected ? (
              <p className="m-0 text-text-muted">{t('admin.inquiries.selectPrompt')}</p>
            ) : (
              <>
                <div className="flex flex-col gap-1 border-b border-border-subtle pb-3">
                  <h2 className="m-0 text-[20px] font-semibold text-white">{selected.name}</h2>
                  <a href={`mailto:${selected.email}`} className="w-fit text-[14px]">
                    {selected.email}
                  </a>
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    <Tag>{t(`contact.categories.${selected.category}`)}</Tag>
                    <Chip>{`${t('admin.inquiries.locale')}: ${selected.locale.toUpperCase()}`}</Chip>
                    {selected.project ? (
                      <Chip>
                        {t('admin.inquiries.projectLinked', { slug: selected.project.slug })}
                      </Chip>
                    ) : null}
                  </div>
                </div>

                {selected.budget_range ? (
                  <p className="m-0 text-[13px] text-text-muted">
                    <strong>{t('admin.inquiries.budget')}:</strong> {selected.budget_range}
                  </p>
                ) : null}

                <p className="m-0 whitespace-pre-wrap rounded-[8px] border border-border-card bg-bg-input p-3.5 text-[14px] text-text-primary">
                  {selected.message}
                </p>

                {selected.user_agent ? (
                  <p className="m-0 break-all text-[12px] text-text-muted">
                    {t('admin.inquiries.userAgent')}: {selected.user_agent}
                  </p>
                ) : null}

                <Field id="inq-status" label={t('admin.inquiries.statusFilter')}>
                  <Select
                    id="inq-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
                  >
                    <option value="new">{t('admin.statuses.new')}</option>
                    <option value="replied">{t('admin.statuses.replied')}</option>
                    <option value="scheduled">{t('admin.statuses.scheduled')}</option>
                    <option value="archived">{t('admin.statuses.archived')}</option>
                  </Select>
                </Field>

                <Field id="inq-notes" label={t('admin.inquiries.internalNotes')}>
                  <Textarea
                    id="inq-notes"
                    rows={4}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button variant="primary" disabled={saving} onClick={handleSave}>
                    {saving ? t('admin.common.saving') : t('admin.common.save')}
                  </Button>

                  {confirmDeleteId === selected.id ? (
                    <Button variant="secondary" onClick={() => handleDelete(selected.id)}>
                      {t('admin.common.confirmDelete')}
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="text-brand-rose"
                    >
                      {t('admin.common.delete')}
                    </Button>
                  )}
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </section>
  );
}
