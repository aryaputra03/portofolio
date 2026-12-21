import { FeaturedProjects } from '@/features/home/FeaturedProjects';
import { Hero } from '@/features/home/Hero';
import { Journey } from '@/features/home/Journey';
import { LatestNotes } from '@/features/home/LatestNotes';
import { Skills } from '@/features/home/Skills';
import { useNotesData, useProjectsData, usePublicSettingsData } from '@/lib/api/usePublicData';
import { useLocale } from '@/lib/i18n/useLocale';
import { useSeoMeta } from '@/lib/seo/useSeoMeta';

export function HomePage() {
  const { locale, t } = useLocale();
  const settings = usePublicSettingsData();
  const projectsState = useProjectsData({ featured: true });
  const notesState = useNotesData();

  useSeoMeta({
    title: t('seo.homeTitle'),
    description: t('seo.homeDescription'),
    locale,
    path: '/',
  });

  return (
    <div className="flex flex-col">
      <Hero settings={settings} />
      <FeaturedProjects
        projects={projectsState.data}
        notice={projectsState.notice}
        onRetry={projectsState.retry}
        onDismissNotice={projectsState.dismissNotice}
      />
      <Skills />
      <Journey />
      <LatestNotes notes={notesState.data} />
    </div>
  );
}
