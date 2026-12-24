import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
import { Tag } from '@/components/ui/Tag';
import { NoteCard } from '@/features/notes/NoteCard';
import { useNotesData } from '@/lib/api/usePublicData';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

export function NotesPage() {
  const { locale, t } = useLocale();
  const notesState = useNotesData();

  useSeoMeta({
    title: t('seo.notesTitle'),
    description: t('seo.notesDescription'),
    locale,
    path: '/notes',
  });

  return (
    <section className="flex flex-col gap-6 pb-8">
      <div className="relative -mx-4 border-b border-border-subtle px-4 pb-8 sm:-mx-8 sm:px-8">
        <div
          aria-hidden="true"
          className="bg-swiss-grid pointer-events-none absolute inset-0 -top-8 mask-[radial-gradient(ellipse_70%_90%_at_25%_20%,#000_30%,transparent_100%)]"
        />
        <div className="relative flex flex-col gap-3">
          <Tag>{t('notes.eyebrow')}</Tag>
          <h1 className="font-heading m-0 text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary sm:text-[42px]">
            {t('notes.heading')}
          </h1>
        </div>
      </div>

      <ApiStatusNotice
        status={notesState.notice}
        onRetry={notesState.retry}
        onDismiss={notesState.dismissNotice}
      />

      {notesState.data.length === 0 ? (
        <Card className="p-6">
          <p className="m-0 text-text-muted">
            {notesState.loading ? t('common.loading') : t('notes.empty')}
          </p>
        </Card>
      ) : (
        <div className="flex max-w-4xl flex-col gap-4">
          {notesState.data.map((note, idx) => (
            <Reveal key={note.id} delayMs={Math.min(idx, 5) * 50}>
              <NoteCard note={note} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
