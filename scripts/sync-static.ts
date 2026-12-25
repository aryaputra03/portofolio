import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const seedPath = path.join(rootDir, 'src/data/snapshot.seed.json');
const detailsPath = path.join(rootDir, 'src/data/static-details.json');

interface RawMetric {
  label?: string;
  value?: string;
}

interface RawProjectListItem {
  id: number;
  slug: string;
  domain: string;
  status: string;
  is_featured: boolean;
  year: number | null;
  tech_stack: string[];
  cover_image_url: string | null;
  translations: Record<string, { title?: string; summary?: string }>;
}

interface RawProjectPublicDetail {
  status: string;
  published_at: string | null;
  repo_url: string | null;
  demo_url: string | null;
  translations: Record<
    string,
    {
      context?: string | null;
      architecture?: string | null;
      tradeoffs?: string | null;
      results?: string | null;
      metrics?: RawMetric[];
    }
  >;
}

interface RawNoteListItem {
  id: number;
  slug: string;
  tags: string[];
  published_at: string | null;
  translations: Record<string, { title?: string; excerpt?: string }>;
}

interface RawNoteDetail {
  translations: Record<string, { body?: string }>;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Sync fetch failed (${response.status}): ${url}`);
  }
  const envelope = (await response.json()) as { data: T };
  return envelope.data;
}

function sanitizeListProject(item: RawProjectListItem) {
  const translations: Record<string, { title: string; summary: string }> = {};
  for (const locale of ['en', 'id'] as const) {
    const t = item.translations?.[locale];
    if (t && typeof t.title === 'string' && typeof t.summary === 'string') {
      translations[locale] = { title: t.title, summary: t.summary };
    }
  }

  return {
    id: item.id,
    slug: item.slug,
    domain: item.domain,
    status: item.status === 'restricted' ? 'restricted' : 'public',
    is_featured: Boolean(item.is_featured),
    year: item.year ?? null,
    tech_stack: Array.isArray(item.tech_stack) ? item.tech_stack : [],
    cover_image_url: item.status === 'restricted' ? null : (item.cover_image_url ?? null),
    translations,
  };
}

function sanitizeListNote(item: RawNoteListItem) {
  const translations: Record<string, { title: string; excerpt: string }> = {};
  for (const locale of ['en', 'id'] as const) {
    const t = item.translations?.[locale];
    if (t && typeof t.title === 'string' && typeof t.excerpt === 'string') {
      translations[locale] = { title: t.title, excerpt: t.excerpt };
    }
  }

  return {
    id: item.id,
    slug: item.slug,
    tags: Array.isArray(item.tags) ? item.tags : [],
    published_at: item.published_at ?? null,
    translations,
  };
}

async function main() {
  const apiUrl = (process.env.SNAPSHOT_API_URL ?? 'http://127.0.0.1:8000')
    .trim()
    .replace(/\/+$/, '');

  const [projects, notes, settings] = await Promise.all([
    fetchJson<RawProjectListItem[]>(`${apiUrl}/api/v1/projects`),
    fetchJson<RawNoteListItem[]>(`${apiUrl}/api/v1/notes`),
    fetchJson<Record<string, unknown>>(`${apiUrl}/api/v1/settings/public`),
  ]);

  const publishedProjects = projects.filter((p) => p.status !== 'draft');
  const publicProjects = publishedProjects.filter((p) => p.status === 'public');

  const projectDetailsMap: Record<string, unknown> = {};
  // Strictly fetch and persist full case-study details ONLY for status === 'public' (FR-09 / NFR-06).
  for (const project of publicProjects) {
    const detail = await fetchJson<RawProjectPublicDetail>(
      `${apiUrl}/api/v1/projects/${encodeURIComponent(project.slug)}`,
    );
    if (detail.status !== 'public') {
      continue;
    }

    const translations: Record<string, unknown> = {};
    for (const locale of ['en', 'id'] as const) {
      const t = detail.translations?.[locale];
      if (!t) continue;
      translations[locale] = {
        context: typeof t.context === 'string' ? t.context : null,
        architecture: typeof t.architecture === 'string' ? t.architecture : null,
        tradeoffs: typeof t.tradeoffs === 'string' ? t.tradeoffs : null,
        results: typeof t.results === 'string' ? t.results : null,
        metrics: Array.isArray(t.metrics)
          ? t.metrics.filter(
              (m): m is { label: string; value: string } =>
                typeof m?.label === 'string' && typeof m?.value === 'string',
            )
          : [],
      };
    }

    projectDetailsMap[project.slug] = {
      published_at: detail.published_at ?? null,
      repo_url: detail.repo_url ?? null,
      demo_url: detail.demo_url ?? null,
      translations,
    };
  }

  const noteDetailsMap: Record<string, unknown> = {};
  for (const note of notes) {
    const detail = await fetchJson<RawNoteDetail>(
      `${apiUrl}/api/v1/notes/${encodeURIComponent(note.slug)}`,
    );
    const translations: Record<string, { body: string }> = {};
    for (const locale of ['en', 'id'] as const) {
      const t = detail.translations?.[locale];
      if (t && typeof t.body === 'string') {
        translations[locale] = { body: t.body };
      }
    }
    noteDetailsMap[note.slug] = { translations };
  }

  mkdirSync(path.dirname(seedPath), { recursive: true });

  const seed = {
    generated_at: new Date().toISOString(),
    source: 'api',
    projects: publishedProjects.map(sanitizeListProject),
    notes: notes.map(sanitizeListNote),
    settings: {
      cv: settings?.cv ?? null,
      profile: settings?.profile ?? null,
    },
  };

  const staticDetails = {
    projects: projectDetailsMap,
    notes: noteDetailsMap,
  };

  writeFileSync(seedPath, `${JSON.stringify(seed, null, 2)}\n`, 'utf-8');
  writeFileSync(detailsPath, `${JSON.stringify(staticDetails, null, 2)}\n`, 'utf-8');

  console.log(
    `[sync-static] Synced ${seed.projects.length} projects (${publicProjects.length} public details) and ${seed.notes.length} notes from ${apiUrl}`,
  );
}

main().catch((err: unknown) => {
  console.error('[sync-static] Failed:', err);
  process.exit(1);
});
