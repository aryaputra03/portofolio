import { ApiStatusNotice } from '@/components/layout/ApiStatusNotice';
import { Card } from '@/components/ui/Card';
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
    <section className="flex flex-col gap-5 pb-6">
      <Tag>{t('notes.eyebrow')}</Tag>
      <h1 className="m-0 text-[32px] font-semibold leading-[1.15] text-text-primary sm:text-[36px]">
        {t('notes.heading')}
      </h1>

      <ApiStatusNotice
        status={notesState.notice}
        onRetry={notesState.retry}
        onDismiss={notesState.dismissNotice}
      />

      {notesState.data.length === 0 ? (
        <Card>
          <p className="m-0 text-text-muted">
            {notesState.loading ? t('common.loading') : t('notes.empty')}
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {notesState.data.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </section>
  );
}
