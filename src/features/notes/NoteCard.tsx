import { Link } from 'react-router-dom';
import { Chip } from '@/components/ui/Chip';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import type { NoteListItem } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { formatPublishedDate, pickTranslation } from '@/lib/utils/format';

export interface NoteCardProps {
  note: NoteListItem;
}

export function NoteCard({ note }: NoteCardProps) {
  const { locale, t, localizedPath } = useLocale();
  const localized = pickTranslation(note.translations, locale);
  if (!localized) {
    return null;
  }

  return (
    <SpotlightCard className="group flex flex-col gap-3 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading m-0 text-[20px] font-semibold leading-snug text-text-primary">
          <Link
            to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
            className="text-text-primary no-underline transition-colors group-hover:text-white"
          >
            {localized.value.title}
          </Link>
        </h2>
        <span className="font-mono text-[12px] text-text-muted tabular-nums">
          {formatPublishedDate(note.published_at, locale)}
        </span>
      </div>

      <p className="m-0 max-w-3xl text-[14.5px] leading-[1.65] text-text-muted">
        {localized.value.excerpt}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {note.tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
          {localized.isFallback ? (
            <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
          ) : null}
        </div>
        <Link
          to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-text-accent no-underline hover:text-white"
        >
          <span>{t('notes.readMore')}</span>
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-150 group-hover:translate-x-1"
          >
            <path d="M5 12h14m-6-6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </SpotlightCard>
  );
}
