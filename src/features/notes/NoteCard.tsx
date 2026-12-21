import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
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
    <Card className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-[18px] font-semibold text-text-primary">
          <Link
            to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
            className="text-text-primary no-underline hover:text-white"
          >
            {localized.value.title}
          </Link>
        </h2>
        <span className="text-[13px] text-text-muted">
          {formatPublishedDate(note.published_at, locale)}
        </span>
      </div>

      <p className="m-0 text-[14px] text-text-muted">{localized.value.excerpt}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {note.tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
          {localized.isFallback ? (
            <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
          ) : null}
        </div>
        <Link
          to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
          className="text-[13px] font-medium underline underline-offset-4"
        >
          {t('notes.readMore')}
        </Link>
      </div>
    </Card>
  );
}
