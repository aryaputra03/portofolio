import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AdminFeedbackBanner } from '@/features/admin/AdminFeedbackBanner';
import type {
  AdminProject,
  AdminProjectSaveRequest,
  AdminProjectTranslation,
  Locale,
  MetricItem,
  ProjectDomain,
  ProjectStatus,
} from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';

function emptyTranslation(): AdminProjectTranslation {
  return {
    title: '',
    summary: '',
    restricted_summary: '',
    context: '',
    architecture: '',
    tradeoffs: '',
    results: '',
    metrics: [],
  };
}

function normalizeTranslation(t?: AdminProjectTranslation): AdminProjectTranslation {
  if (!t) {
    return emptyTranslation();
  }
  return {
    title: t.title ?? '',
    summary: t.summary ?? '',
    restricted_summary: t.restricted_summary ?? '',
    context: t.context ?? '',
    architecture: t.architecture ?? '',
    tradeoffs: t.tradeoffs ?? '',
    results: t.results ?? '',
    metrics: Array.isArray(t.metrics) ? t.metrics.map((m) => ({ ...m })) : [],
  };
}

function hasAnyContent(t: AdminProjectTranslation): boolean {
  return (
    t.title.trim() !== '' ||
    t.summary.trim() !== '' ||
    (t.restricted_summary ?? '').trim() !== '' ||
    (t.context ?? '').trim() !== '' ||
    (t.architecture ?? '').trim() !== '' ||
    (t.tradeoffs ?? '').trim() !== '' ||
    (t.results ?? '').trim() !== '' ||
    t.metrics.length > 0
  );
}

function cleanTranslation(t: AdminProjectTranslation): AdminProjectTranslation {
  return {
    title: t.title.trim(),
    summary: t.summary.trim(),
    restricted_summary: (t.restricted_summary ?? '').trim() || null,
    context: (t.context ?? '').trim() || null,
    architecture: (t.architecture ?? '').trim() || null,
    tradeoffs: (t.tradeoffs ?? '').trim() || null,
    results: (t.results ?? '').trim() || null,
    metrics: t.metrics
      .map((m) => ({ label: m.label.trim(), value: m.value.trim() }))
      .filter((m) => m.label !== '' && m.value !== ''),
  };
}

export interface ProjectEditorFormProps {
  initial?: AdminProject | null;
  saving: boolean;
  errorMessage: string | null;
  fieldErrors: Record<string, string[]>;
  onSubmit: (payload: AdminProjectSaveRequest) => void;
  onCancel: () => void;
}

export function ProjectEditorForm({
  initial,
  saving,
  errorMessage,
  fieldErrors,
  onSubmit,
  onCancel,
}: ProjectEditorFormProps) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<Locale>('en');

  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [domain, setDomain] = useState<ProjectDomain>(initial?.domain ?? 'software-engineering');
  const [status, setStatus] = useState<ProjectStatus>(initial?.status ?? 'draft');
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 0));
  const [year, setYear] = useState(initial?.year ? String(initial.year) : '');
  const [techStackRaw, setTechStackRaw] = useState((initial?.tech_stack ?? []).join(', '));
  const [repoUrl, setRepoUrl] = useState(initial?.repo_url ?? '');
  const [demoUrl, setDemoUrl] = useState(initial?.demo_url ?? '');
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.cover_image_url ?? '');

  const [en, setEn] = useState<AdminProjectTranslation>(() =>
    normalizeTranslation(initial?.translations.en),
  );
  const [idTrans, setIdTrans] = useState<AdminProjectTranslation>(() =>
    normalizeTranslation(initial?.translations.id),
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const currentTrans = activeTab === 'en' ? en : idTrans;
  const setCurrentTrans = activeTab === 'en' ? setEn : setIdTrans;

  const isPublicSlugChanged =
    initial != null &&
    initial.status !== 'draft' &&
    slug.trim() !== '' &&
    slug.trim() !== initial.slug;

  const updateTranslationField = <K extends keyof AdminProjectTranslation>(
    key: K,
    value: AdminProjectTranslation[K],
  ) => {
    setCurrentTrans((prev) => ({ ...prev, [key]: value }));
  };

  const addMetric = () => {
    updateTranslationField('metrics', [...currentTrans.metrics, { label: '', value: '' }]);
  };

  const updateMetric = (index: number, patch: Partial<MetricItem>) => {
    const next = currentTrans.metrics.map((m, idx) => (idx === index ? { ...m, ...patch } : m));
    updateTranslationField('metrics', next);
  };

  const removeMetric = (index: number) => {
    updateTranslationField(
      'metrics',
      currentTrans.metrics.filter((_, idx) => idx !== index),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    if (en.title.trim() === '' || en.summary.trim() === '') {
      setActiveTab('en');
      setLocalError(t('admin.common.requiredEn'));
      return;
    }

    if (status === 'public') {
      const missingPublic =
        !(en.context ?? '').trim() ||
        !(en.architecture ?? '').trim() ||
        !(en.tradeoffs ?? '').trim() ||
        !(en.results ?? '').trim();
      if (missingPublic) {
        setActiveTab('en');
        setLocalError(t('admin.projects.publicRequiredHint'));
        return;
      }
    }

    if (status === 'restricted' && !(en.restricted_summary ?? '').trim()) {
      setActiveTab('en');
      setLocalError(t('admin.projects.restrictedRequiredHint'));
      return;
    }

    const techStack = techStackRaw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 20);

    const payload: AdminProjectSaveRequest = {
      slug: slug.trim(),
      domain,
      status,
      is_featured: isFeatured,
      sort_order: Number.parseInt(sortOrder, 10) || 0,
      tech_stack: techStack,
      repo_url: repoUrl.trim() || null,
      demo_url: demoUrl.trim() || null,
      cover_image_url: coverImageUrl.trim() || null,
      year: year.trim() ? Number.parseInt(year, 10) : null,
      translations: {
        en: cleanTranslation(en),
        ...(hasAnyContent(idTrans) ? { id: cleanTranslation(idTrans) } : {}),
      },
    };

    onSubmit(payload);
  };

  const firstError = (key: string): string | undefined => fieldErrors[key]?.[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {localError || errorMessage ? (
        <AdminFeedbackBanner kind="err" text={localError ?? errorMessage ?? ''} />
      ) : null}

      <Card className="flex flex-col gap-5 p-6">
        <SectionHeading index="01">{t('admin.projects.metadataSection')}</SectionHeading>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            id="proj-slug"
            label={t('admin.projects.slug')}
            hint={isPublicSlugChanged ? t('admin.common.slugWarning') : undefined}
            error={firstError('slug')}
          >
            <Input
              id="proj-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
              placeholder="my-project-slug"
              className="font-mono text-[13px]"
            />
          </Field>

          <Field id="proj-domain" label={t('admin.projects.domain')} error={firstError('domain')}>
            <Select
              id="proj-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value as ProjectDomain)}
            >
              <option value="software-engineering">{t('domains.software-engineering')}</option>
              <option value="data-science">{t('domains.data-science')}</option>
              <option value="control-systems">{t('domains.control-systems')}</option>
            </Select>
          </Field>

          <Field id="proj-status" label={t('admin.projects.status')} error={firstError('status')}>
            <Select
              id="proj-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            >
              <option value="draft">{t('admin.statuses.draft')}</option>
              <option value="public">{t('admin.statuses.public')}</option>
              <option value="restricted">{t('admin.statuses.restricted')}</option>
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="proj-year" label={t('admin.projects.year')} error={firstError('year')}>
              <Input
                id="proj-year"
                type="number"
                min={1990}
                max={2100}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </Field>
            <Field
              id="proj-sort"
              label={t('admin.projects.sortOrder')}
              error={firstError('sort_order')}
            >
              <Input
                id="proj-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </Field>
          </div>

          <Field
            id="proj-tech"
            label={t('admin.projects.techStack')}
            error={firstError('tech_stack')}
            className="md:col-span-2"
          >
            <Input
              id="proj-tech"
              value={techStackRaw}
              onChange={(e) => setTechStackRaw(e.target.value)}
              placeholder="PHP, Laravel, React, PostgreSQL"
            />
          </Field>

          <Field id="proj-repo" label={t('admin.projects.repoUrl')} error={firstError('repo_url')}>
            <Input
              id="proj-repo"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
            />
          </Field>

          <Field id="proj-demo" label={t('admin.projects.demoUrl')} error={firstError('demo_url')}>
            <Input
              id="proj-demo"
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://..."
            />
          </Field>

          <Field
            id="proj-cover"
            label={t('admin.projects.coverImageUrl')}
            error={firstError('cover_image_url')}
          >
            <Input
              id="proj-cover"
              type="url"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </Field>

          <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-[8px] border border-border-subtle bg-bg-input px-3.5 py-2.5 font-medium text-text-primary transition-colors hover:border-border-control">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-brand-cobalt"
            />
            {t('admin.projects.featured')}
          </label>
        </div>
      </Card>

      <Card className="flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <SectionHeading index="02">{t('admin.projects.contentSection')}</SectionHeading>
          <div
            role="tablist"
            className="inline-flex rounded-[8px] border border-border-control bg-bg-input p-0.5"
          >
            {(['en', 'id'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={[
                  'cursor-pointer rounded-[6px] px-3.5 py-1.5 font-mono text-[11.5px] font-medium transition-colors',
                  activeTab === tab
                    ? 'bg-brand-cobalt text-white'
                    : 'text-text-muted hover:text-white',
                ].join(' ')}
              >
                {tab === 'en' ? t('admin.common.tabEn') : t('admin.common.tabId')}
              </button>
            ))}
          </div>
        </div>

        <Field
          id={`proj-title-${activeTab}`}
          label={t('admin.projects.titleField')}
          error={firstError(`translations.${activeTab}.title`)}
        >
          <Input
            id={`proj-title-${activeTab}`}
            value={currentTrans.title}
            onChange={(e) => updateTranslationField('title', e.target.value)}
            maxLength={160}
          />
        </Field>

        <Field
          id={`proj-summary-${activeTab}`}
          label={t('admin.projects.summaryField')}
          error={firstError(`translations.${activeTab}.summary`)}
        >
          <Textarea
            id={`proj-summary-${activeTab}`}
            rows={2}
            value={currentTrans.summary}
            onChange={(e) => updateTranslationField('summary', e.target.value)}
            maxLength={400}
          />
        </Field>

        <Field
          id={`proj-restricted-${activeTab}`}
          label={t('admin.projects.restrictedSummaryField')}
          hint={
            status === 'restricted' && activeTab === 'en'
              ? t('admin.projects.restrictedRequiredHint')
              : undefined
          }
          error={firstError(`translations.${activeTab}.restricted_summary`)}
        >
          <Textarea
            id={`proj-restricted-${activeTab}`}
            rows={3}
            value={currentTrans.restricted_summary ?? ''}
            onChange={(e) => updateTranslationField('restricted_summary', e.target.value)}
          />
        </Field>

        <Field
          id={`proj-context-${activeTab}`}
          label={t('admin.projects.contextField')}
          hint={
            status === 'public' && activeTab === 'en'
              ? t('admin.projects.publicRequiredHint')
              : undefined
          }
          error={firstError(`translations.${activeTab}.context`)}
        >
          <Textarea
            id={`proj-context-${activeTab}`}
            rows={4}
            value={currentTrans.context ?? ''}
            onChange={(e) => updateTranslationField('context', e.target.value)}
          />
        </Field>

        <Field
          id={`proj-arch-${activeTab}`}
          label={t('admin.projects.architectureField')}
          error={firstError(`translations.${activeTab}.architecture`)}
        >
          <Textarea
            id={`proj-arch-${activeTab}`}
            rows={4}
            value={currentTrans.architecture ?? ''}
            onChange={(e) => updateTranslationField('architecture', e.target.value)}
          />
        </Field>

        <Field
          id={`proj-tradeoffs-${activeTab}`}
          label={t('admin.projects.tradeoffsField')}
          error={firstError(`translations.${activeTab}.tradeoffs`)}
        >
          <Textarea
            id={`proj-tradeoffs-${activeTab}`}
            rows={3}
            value={currentTrans.tradeoffs ?? ''}
            onChange={(e) => updateTranslationField('tradeoffs', e.target.value)}
          />
        </Field>

        <Field
          id={`proj-results-${activeTab}`}
          label={t('admin.projects.resultsField')}
          error={firstError(`translations.${activeTab}.results`)}
        >
          <Textarea
            id={`proj-results-${activeTab}`}
            rows={3}
            value={currentTrans.results ?? ''}
            onChange={(e) => updateTranslationField('results', e.target.value)}
          />
        </Field>

        <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
          <div className="flex items-center justify-between gap-2">
            <SectionHeading index="03">{t('admin.projects.metricsTitle')}</SectionHeading>
            <Button
              variant="secondary"
              onClick={addMetric}
              className="gap-1.5 px-3 py-1.5 text-[12px]"
            >
              <svg
                aria-hidden="true"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>{t('admin.projects.addMetric')}</span>
            </Button>
          </div>
          {currentTrans.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-[8px] border border-border-subtle bg-bg-input p-2.5 sm:grid-cols-[1fr_1fr_auto]"
            >
              <Input
                aria-label={t('admin.projects.metricLabel')}
                placeholder={t('admin.projects.metricLabel')}
                value={metric.label}
                onChange={(e) => updateMetric(idx, { label: e.target.value })}
              />
              <Input
                aria-label={t('admin.projects.metricValue')}
                placeholder={t('admin.projects.metricValue')}
                value={metric.value}
                onChange={(e) => updateMetric(idx, { value: e.target.value })}
                className="font-mono text-[13px]"
              />
              <Button
                variant="ghost"
                onClick={() => removeMetric(idx)}
                className="px-3 py-2 text-[12px] text-brand-rose"
              >
                {t('admin.projects.removeMetric')}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <div className="sticky bottom-4 z-20 flex flex-wrap items-center gap-3 rounded-[12px] border border-border-control/80 bg-bg-page/88 px-4 py-3 backdrop-blur-md">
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
