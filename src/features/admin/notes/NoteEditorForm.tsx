import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { MarkdownView } from '@/components/ui/MarkdownView';
import type {
  AdminNote,
  AdminNoteSaveRequest,
  Locale,
  NoteDetailTranslation,
  NoteStatus,
} from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

function emptyNote(): NoteDetailTranslation {
  return { title: '', excerpt: '', body: '' };
}

function hasAnyNoteContent(t: NoteDetailTranslation): boolean {
  return t.title.trim() !== '' || t.excerpt.trim() !== '' || t.body.trim() !== '';
}

export interface NoteEditorFormProps {
  initial?: AdminNote | null;
  saving: boolean;
  errorMessage: string | null;
  fieldErrors: Record<string, string[]>;
  onSubmit: (payload: AdminNoteSaveRequest) => void;
  onCancel: () => void;
}

export function NoteEditorForm({
  initial,
  saving,
  errorMessage,
  fieldErrors,
  onSubmit,
  onCancel,
}: NoteEditorFormProps) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<Locale>('en');
  const [bodyMode, setBodyMode] = useState<'write' | 'preview'>('write');

  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [status, setStatus] = useState<NoteStatus>(initial?.status ?? 'draft');
  const [tagsRaw, setTagsRaw] = useState((initial?.tags ?? []).join(', '));
  const [en, setEn] = useState<NoteDetailTranslation>(() => ({
    ...(initial?.translations.en ?? emptyNote()),
  }));
  const [idTrans, setIdTrans] = useState<NoteDetailTranslation>(() => ({
    ...(initial?.translations.id ?? emptyNote()),
  }));
  const [localError, setLocalError] = useState<string | null>(null);

  const current = activeTab === 'en' ? en : idTrans;
  const setCurrent = activeTab === 'en' ? setEn : setIdTrans;

  const isPublicSlugChanged =
    initial != null &&
    initial.status === 'public' &&
    slug.trim() !== '' &&
    slug.trim() !== initial.slug;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    if (!en.title.trim() || !en.excerpt.trim() || !en.body.trim()) {
      setActiveTab('en');
      setLocalError(t('admin.common.requiredEn'));
      return;
    }

    const tags = tagsRaw
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload: AdminNoteSaveRequest = {
      slug: slug.trim(),
      status,
      tags,
      translations: {
        en: {
          title: en.title.trim(),
          excerpt: en.excerpt.trim(),
          body: en.body,
        },
        ...(hasAnyNoteContent(idTrans)
          ? {
              id: {
                title: idTrans.title.trim(),
                excerpt: idTrans.excerpt.trim(),
                body: idTrans.body,
              },
            }
          : {}),
      },
    };

    onSubmit(payload);
  };

  const firstError = (key: string): string | undefined => fieldErrors[key]?.[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {localError || errorMessage ? (
        <div
          role="alert"
          className="rounded-[10px] border border-brand-rose/60 bg-bg-surface px-4 py-3 text-[13px] text-brand-rose"
        >
          {localError ?? errorMessage}
        </div>
      ) : null}

      <Card className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field
          id="note-slug"
          label={t('admin.notes.slug')}
          hint={isPublicSlugChanged ? t('admin.common.slugWarning') : undefined}
          error={firstError('slug')}
        >
          <Input
            id="note-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            placeholder="my-engineering-note"
          />
        </Field>

        <Field id="note-status" label={t('admin.notes.status')} error={firstError('status')}>
          <Select
            id="note-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as NoteStatus)}
          >
            <option value="draft">{t('admin.statuses.draft')}</option>
            <option value="public">{t('admin.statuses.public')}</option>
          </Select>
        </Field>

        <Field
          id="note-tags"
          label={t('admin.notes.tags')}
          error={firstError('tags')}
          className="md:col-span-2"
        >
          <Input
            id="note-tags"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="laravel, sanctum, architecture"
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-4">
        <div role="tablist" className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
          {(['en', 'id'] as const).map((tab) => (
            <Button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              variant={activeTab === tab ? 'primary' : 'secondary'}
              onClick={() => setActiveTab(tab)}
              className="px-4 py-2 text-[12px]"
            >
              {tab === 'en' ? t('admin.common.tabEn') : t('admin.common.tabId')}
            </Button>
          ))}
        </div>

        <Field
          id={`note-title-${activeTab}`}
          label={t('admin.notes.titleField')}
          error={firstError(`translations.${activeTab}.title`)}
        >
          <Input
            id={`note-title-${activeTab}`}
            value={current.title}
            onChange={(e) => setCurrent((prev) => ({ ...prev, title: e.target.value }))}
            maxLength={160}
          />
        </Field>

        <Field
          id={`note-excerpt-${activeTab}`}
          label={t('admin.notes.excerptField')}
          error={firstError(`translations.${activeTab}.excerpt`)}
        >
          <Textarea
            id={`note-excerpt-${activeTab}`}
            rows={2}
            value={current.excerpt}
            onChange={(e) => setCurrent((prev) => ({ ...prev, excerpt: e.target.value }))}
            maxLength={400}
          />
        </Field>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`note-body-${activeTab}`} className="font-semibold text-text-primary">
              {t('admin.notes.bodyField')}
            </label>
            <div className="flex gap-2">
              <Button
                variant={bodyMode === 'write' ? 'primary' : 'secondary'}
                onClick={() => setBodyMode('write')}
                className="px-3 py-1.5 text-[12px]"
              >
                {t('admin.notes.writeTab')}
              </Button>
              <Button
                variant={bodyMode === 'preview' ? 'primary' : 'secondary'}
                onClick={() => setBodyMode('preview')}
                className="px-3 py-1.5 text-[12px]"
              >
                {t('admin.notes.previewTab')}
              </Button>
            </div>
          </div>

          {bodyMode === 'write' ? (
            <Textarea
              id={`note-body-${activeTab}`}
              rows={12}
              value={current.body}
              onChange={(e) => setCurrent((prev) => ({ ...prev, body: e.target.value }))}
              className="font-mono text-[13px]"
            />
          ) : (
            <div className="min-h-[240px] rounded-[6px] border-[1.5px] border-border-control bg-bg-input p-4">
              {current.body.trim() ? (
                <MarkdownView content={current.body} />
              ) : (
                <p className="m-0 text-text-muted">{t('admin.notes.previewEmpty')}</p>
              )}
            </div>
          )}

          {firstError(`translations.${activeTab}.body`) ? (
            <p role="alert" className="m-0 text-[12px] font-medium text-brand-rose">
              {firstError(`translations.${activeTab}.body`)}
            </p>
          ) : null}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? t('admin.common.saving') : t('admin.common.save')}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {t('admin.common.cancel')}
        </Button>
      </div>
    </form>
  );
}
