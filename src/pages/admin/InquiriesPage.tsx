import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Reveal } from '@/components/ui/Reveal';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Tag } from '@/components/ui/Tag';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import { AdminPageHeader } from '@/features/admin/AdminPageHeader';
import { AdminStatusBadge } from '@/features/admin/AdminStatusBadge';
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

  const stats = [
    { label: t('admin.stats.total'), value: inquiries.length, dot: 'bg-text-tag' },
    {
      label: t('admin.statuses.new'),
      value: inquiries.filter((i) => i.status === 'new').length,
      dot: 'bg-brand-violet',
    },
    {
      label: t('admin.statuses.replied'),
      value: inquiries.filter((i) => i.status === 'replied').length,
      dot: 'bg-brand-signal',
    },
    {
      label: t('admin.statuses.scheduled'),
      value: inquiries.filter((i) => i.status === 'scheduled').length,
      dot: 'bg-amber-400',
    },
  ];

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader eyebrow={t('admin.inquiries.eyebrow')} title={t('admin.inquiries.title')} />

      {!loading ? (
        <Reveal>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
          className="w-auto min-w-[150px]"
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
          className="w-auto min-w-[150px]"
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

      {feedback ? <AdminFeedbackBanner kind={feedback.kind} text={feedback.text} /> : null}

      {loading ? (
        <p role="status" className="py-6 font-mono text-[13px] text-text-muted">
          {t('common.loading')}
        </p>
      ) : inquiries.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="m-0 text-[14px] text-text-muted">{t('admin.common.empty')}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.35fr]">
          <div className="flex flex-col gap-2.5">
            {inquiries.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={[
                    'bento-card-hover flex w-full cursor-pointer flex-col gap-2 rounded-[12px] border border-l-[3px] p-4 text-left',
                    isSelected
                      ? 'border-border-secondary-btn/70 border-l-brand-cobalt bg-bg-surface-alt'
                      : 'border-border-card border-l-transparent bg-bg-surface hover:bg-bg-surface-alt/70',
                  ].join(' ')}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-heading text-[15px] font-semibold text-text-primary">
                      {item.name}
                    </strong>
                    <span className="font-mono text-[11px] text-text-muted tabular-nums">
                      {formatPublishedDate(item.created_at, locale)}
                    </span>
                  </div>
                  <span className="font-mono text-[12px] text-text-muted">{item.email}</span>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <Tag>{t(`contact.categories.${item.category}`)}</Tag>
                    <AdminStatusBadge
                      tone={item.status}
                      label={t(`admin.statuses.${item.status}`)}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <SpotlightCard
            variant="highlight"
            className="flex h-fit flex-col gap-4 p-6 lg:sticky lg:top-24"
          >
            {!selected ? (
              <p className="m-0 text-text-muted">{t('admin.inquiries.selectPrompt')}</p>
            ) : (
              <div key={selected.id} className="page-enter flex flex-col gap-4">
                <div className="flex flex-col gap-1.5 border-b border-border-subtle pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-heading m-0 text-[22px] font-bold tracking-[-0.02em] text-white">
                      {selected.name}
                    </h2>
                    <AdminStatusBadge
                      tone={selected.status}
                      label={t(`admin.statuses.${selected.status}`)}
                    />
                  </div>
                  <a
                    href={`mailto:${selected.email}`}
                    className="w-fit font-mono text-[13px] text-text-accent"
                  >
                    {selected.email}
                  </a>
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    <Tag>{t(`contact.categories.${selected.category}`)}</Tag>
                    <Chip className="font-mono text-[11px]">
                      {`${t('admin.inquiries.locale')}: ${selected.locale.toUpperCase()}`}
                    </Chip>
                    {selected.project ? (
                      <Chip className="font-mono text-[11px]">
                        {t('admin.inquiries.projectLinked', { slug: selected.project.slug })}
                      </Chip>
                    ) : null}
                  </div>
                </div>

                {selected.budget_range ? (
                  <p className="m-0 font-mono text-[12.5px] text-text-muted">
                    <strong className="text-text-nav">{t('admin.inquiries.budget')}:</strong>{' '}
                    {selected.budget_range}
                  </p>
                ) : null}

                <p className="m-0 whitespace-pre-wrap rounded-[10px] border border-border-card bg-bg-input p-4 text-[14px] leading-relaxed text-text-primary">
                  {selected.message}
                </p>

                {selected.user_agent ? (
                  <p className="m-0 break-all font-mono text-[11px] text-text-muted">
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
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
                      className="text-brand-rose hover:border-brand-rose/40"
                    >
                      {t('admin.common.delete')}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </SpotlightCard>
        </div>
      )}
    </section>
  );
}
