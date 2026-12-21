import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiStatusNotice, type ApiNoticeStatus } from '@/components/layout/ApiStatusNotice';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Tag } from '@/components/ui/Tag';
import { MarkdownView } from '@/components/ui/MarkdownView';
import { getNoteBySlug } from '@/lib/api/endpoints/public';
import { ApiError } from '@/lib/api/errors';
import type { NoteDetail } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';
import { formatPublishedDate, pickTranslation } from '@/lib/utils/format';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function NoteDetailPage() {
  const { slug = '' } = useParams();
  const { locale, t, localizedPath } = useLocale();
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<{
    note: NoteDetail | null;
    loading: boolean;
    notFound: boolean;
    notice: ApiNoticeStatus;
  }>({
    note: null,
    loading: true,
    notFound: false,
    notice: 'hidden',
  });

  useEffect(() => {
    if (!slug) {
      setState({ note: null, loading: false, notFound: true, notice: 'hidden' });
      return;
    }

    const controller = new AbortController();
    setState({ note: null, loading: true, notFound: false, notice: 'hidden' });

    getNoteBySlug(slug, {
      signal: controller.signal,
      onSlow: () => {
        if (!controller.signal.aborted) {
          setState((prev) => ({ ...prev, notice: 'connecting' }));
        }
      },
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setState({ note: res.data, loading: false, notFound: false, notice: 'hidden' });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        if (err instanceof ApiError && err.code === 'NOT_FOUND') {
          setState({ note: null, loading: false, notFound: true, notice: 'hidden' });
        } else {
          setState({ note: null, loading: false, notFound: false, notice: 'snapshot' });
        }
      });

    return () => controller.abort();
  }, [slug, reloadTick]);

  const seoLocalized = state.note ? pickTranslation(state.note.translations, locale) : null;
  useSeoMeta({
    title: seoLocalized
      ? `${seoLocalized.value.title} — ${t('seo.noteSuffix')}`
      : t('seo.notesTitle'),
    description: seoLocalized ? seoLocalized.value.excerpt : t('seo.notesDescription'),
    locale,
    path: `/notes/${slug}`,
    ogType: 'article',
    noindex: state.notFound,
  });

  if (state.notFound) {
    return <NotFoundPage />;
  }

  if (state.loading) {
    return (
      <div className="flex flex-col gap-4 py-6">
        <ApiStatusNotice status={state.notice} />
        <p role="status" className="text-text-muted">
          {t('common.loading')}
        </p>
      </div>
    );
  }

  if (!state.note) {
    return (
      <div className="flex flex-col gap-4 py-6">
        <ApiStatusNotice
          status={state.notice === 'hidden' ? 'snapshot' : state.notice}
          onRetry={() => setReloadTick((n) => n + 1)}
        />
        <p className="text-text-muted">{t('notes.loadError')}</p>
        <div>
          <Link to={localizedPath('/notes')} className={buttonClasses('secondary')}>
            {t('common.backNotes')}
          </Link>
        </div>
      </div>
    );
  }

  const localized = pickTranslation(state.note.translations, locale);
  if (!localized) {
    return <NotFoundPage />;
  }

  return (
    <article className="flex flex-col gap-6 pb-6">
      <div className="flex flex-col gap-3 border-b border-border-subtle pb-6">
        <p className="m-0 text-[13px] text-text-muted">
          <Link to={localizedPath('/notes')} className="no-underline hover:underline">
            {t('notes.heading')}
          </Link>{' '}
          / <span>{localized.value.title}</span>
        </p>
        <Tag>{t('notes.eyebrow')}</Tag>
        <h1 className="m-0 text-[28px] font-semibold leading-[1.2] text-text-primary sm:text-[34px]">
          {localized.value.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-text-muted">
            {formatPublishedDate(state.note.published_at, locale)}
          </span>
          {state.note.tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
          {localized.isFallback ? (
            <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
          ) : null}
        </div>
      </div>

      <Card className="p-6">
        <MarkdownView content={localized.value.body} />
      </Card>

      <div>
        <Link to={localizedPath('/notes')} className={buttonClasses('secondary')}>
          {t('common.backNotes')}
        </Link>
      </div>
    </article>
  );
}
