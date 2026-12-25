import seedSnapshot from '@/data/snapshot.seed.json';
import staticDetailsJson from '@/data/static-details.json';
import type {
  Locale,
  NoteDetail,
  NoteDetailTranslation,
  ProjectDetail,
  ProjectPublicTranslation,
  ProjectRestrictedTranslation,
  SnapshotData,
} from '@/lib/api/types';

interface StaticPublicProjectDetail {
  published_at: string | null;
  repo_url: string | null;
  demo_url: string | null;
  translations: Partial<
    Record<
      Locale,
      Pick<
        ProjectPublicTranslation,
        'context' | 'architecture' | 'tradeoffs' | 'results' | 'metrics'
      >
    >
  >;
}

interface StaticNoteDetail {
  translations: Partial<Record<Locale, { body: string }>>;
}

interface StaticDetailsData {
  projects: Record<string, StaticPublicProjectDetail>;
  notes: Record<string, StaticNoteDetail>;
}

// Statically bundled fallback so `/` and `/projects` render immediately during API cold start
// or in frontend-only static deployments (03 §3, NFR-03, D9).
export function getBundledSnapshot(): SnapshotData {
  return seedSnapshot as SnapshotData;
}

function getStaticDetails(): StaticDetailsData {
  return staticDetailsJson as unknown as StaticDetailsData;
}

export function getStaticProjectBySlug(slug: string): ProjectDetail | null {
  const item = getBundledSnapshot().projects.find((project) => project.slug === slug);
  if (!item) {
    return null;
  }

  // Defense-in-depth: restricted projects NEVER read full detail records (FR-09 / NFR-06).
  if (item.status === 'restricted') {
    const translations: Partial<Record<Locale, ProjectRestrictedTranslation>> = {};
    for (const locale of ['en', 'id'] as const) {
      const t = item.translations[locale];
      if (t) {
        translations[locale] = {
          title: t.title,
          summary: t.summary,
          restricted_summary: null,
        };
      }
    }

    return {
      id: item.id,
      slug: item.slug,
      domain: item.domain,
      status: 'restricted',
      is_featured: item.is_featured,
      year: item.year,
      tech_stack: item.tech_stack,
      cover_image_url: null,
      published_at: null,
      translations,
    };
  }

  const detail = getStaticDetails().projects[slug];
  const translations: Partial<Record<Locale, ProjectPublicTranslation>> = {};
  for (const locale of ['en', 'id'] as const) {
    const tList = item.translations[locale];
    if (!tList) {
      continue;
    }
    const tDetail = detail?.translations[locale];
    translations[locale] = {
      title: tList.title,
      summary: tList.summary,
      context: tDetail?.context ?? tList.summary,
      architecture: tDetail?.architecture ?? null,
      tradeoffs: tDetail?.tradeoffs ?? null,
      results: tDetail?.results ?? null,
      metrics: Array.isArray(tDetail?.metrics) ? tDetail.metrics : [],
    };
  }

  return {
    id: item.id,
    slug: item.slug,
    domain: item.domain,
    status: 'public',
    is_featured: item.is_featured,
    year: item.year,
    tech_stack: item.tech_stack,
    cover_image_url: item.cover_image_url,
    published_at: detail?.published_at ?? null,
    repo_url: detail?.repo_url ?? null,
    demo_url: detail?.demo_url ?? null,
    translations,
  };
}

export function getStaticNoteBySlug(slug: string): NoteDetail | null {
  const item = getBundledSnapshot().notes.find((note) => note.slug === slug);
  if (!item) {
    return null;
  }

  const detail = getStaticDetails().notes[slug];
  const translations: Partial<Record<Locale, NoteDetailTranslation>> = {};
  for (const locale of ['en', 'id'] as const) {
    const tList = item.translations[locale];
    if (!tList) {
      continue;
    }
    const tDetail = detail?.translations[locale];
    translations[locale] = {
      title: tList.title,
      excerpt: tList.excerpt,
      body: tDetail?.body ?? tList.excerpt,
    };
  }

  return {
    id: item.id,
    slug: item.slug,
    tags: item.tags,
    published_at: item.published_at,
    translations,
  };
}
