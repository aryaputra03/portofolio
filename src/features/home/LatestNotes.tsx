import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { NoteListItem } from '@/lib/api/types';
import { useLocale } from '@/lib/i18n/useLocale';
import { formatPublishedDate, pickTranslation } from '@/lib/utils/format';

export interface LatestNotesProps {
  notes: NoteListItem[];
}

export function LatestNotes({ notes }: LatestNotesProps) {
  const { locale, t, localizedPath } = useLocale();
  const visible = notes.slice(0, 2);

  return (
    <>
      <section className="flex flex-col gap-4 border-b border-border-subtle py-10">
        <SectionHeading>{t('home.notesHeading')}</SectionHeading>

        {visible.length === 0 ? (
          <Card>
            <p className="m-0 text-text-muted">{t('home.notesEmpty')}</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {visible.map((note) => {
              const localized = pickTranslation(note.translations, locale);
              if (!localized) {
                return null;
              }
              return (
                <Card
                  key={note.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3.5"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Link
                      to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
                      className="font-medium text-text-primary no-underline hover:text-white"
                    >
                      {localized.value.title}
                    </Link>
                    {localized.isFallback ? (
                      <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
                    ) : null}
                  </div>
                  <span className="text-[13px] text-text-muted">
                    {formatPublishedDate(note.published_at, locale)}
                  </span>
                </Card>
              );
            })}
          </div>
        )}

        <p className="m-0 pt-1">
          <Link to={localizedPath('/notes')} className="font-medium underline underline-offset-4">
            {t('home.viewAllNotes')}
          </Link>
        </p>
      </section>

      <section className="py-10">
        <Card className="flex flex-col items-center gap-4 px-6 py-9 text-center">
          <SectionHeading className="justify-center">{t('home.ctaHeading')}</SectionHeading>
          <ButtonLink to={localizedPath('/contact')} variant="primary">
            {t('home.ctaButton')}
          </ButtonLink>
        </Card>
      </section>
    </>
  );
}
