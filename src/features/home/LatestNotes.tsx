import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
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
      <section className="flex flex-col gap-6 border-b border-border-subtle py-12 sm:py-14">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading index="04">{t('home.notesHeading')}</SectionHeading>
          <Link
            to={localizedPath('/notes')}
            className="group inline-flex items-center gap-1.5 font-mono text-[12.5px] font-medium text-text-accent no-underline hover:text-white"
          >
            <span>{t('home.viewAllNotes')}</span>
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
        </Reveal>

        <Reveal delayMs={60}>
          {visible.length === 0 ? (
            <Card>
              <p className="m-0 text-text-muted">{t('home.notesEmpty')}</p>
            </Card>
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-border-card bg-bg-surface">
              {visible.map((note, idx) => {
                const localized = pickTranslation(note.translations, locale);
                if (!localized) {
                  return null;
                }
                return (
                  <Link
                    key={note.id}
                    to={localizedPath(`/notes/${encodeURIComponent(note.slug)}`)}
                    className={[
                      'group flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-text-primary no-underline transition-colors hover:bg-bg-surface-alt hover:text-white',
                      idx > 0 ? 'border-t border-border-subtle' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                      <span className="font-heading text-[15.5px] font-semibold">
                        {localized.value.title}
                      </span>
                      {localized.isFallback ? (
                        <Chip title={t('common.fallbackTitle')}>{t('common.fallbackBadge')}</Chip>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[12px] text-text-muted tabular-nums">
                      <span>{formatPublishedDate(note.published_at, locale)}</span>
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
                        className="text-text-accent transition-transform duration-150 group-hover:translate-x-1"
                      >
                        <path d="M5 12h14m-6-6l6 6-6 6" />
                      </svg>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Reveal>
      </section>

      <section className="pt-12 pb-6 sm:pt-14">
        <Reveal>
          <SpotlightCard interactive={false} className="px-6 py-12 text-center sm:px-10">
            <div
              aria-hidden="true"
              className="bg-swiss-grid pointer-events-none absolute inset-0 opacity-60 mask-[radial-gradient(ellipse_70%_90%_at_50%_50%,#000_20%,transparent_100%)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-px bg-gradient-to-r from-transparent via-brand-cobalt to-transparent"
            />
            <div className="relative flex flex-col items-center gap-5">
              <h2 className="font-heading m-0 text-[26px] font-bold tracking-[-0.025em] text-text-primary sm:text-[32px]">
                {t('home.ctaHeading')}
              </h2>
              <ButtonLink to={localizedPath('/contact')} variant="primary" className="px-6 py-3">
                {t('home.ctaButton')}
              </ButtonLink>
            </div>
          </SpotlightCard>
        </Reveal>
      </section>
    </>
  );
}
