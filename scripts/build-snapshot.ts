import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const seedPath = path.join(rootDir, 'src/data/snapshot.seed.json');
const outputPath = path.join(rootDir, 'src/data/snapshot.generated.json');

interface RawProject {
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

interface RawNote {
  id: number;
  slug: string;
  tags: string[];
  published_at: string | null;
  translations: Record<string, { title?: string; excerpt?: string }>;
}

// Strict allowlist: never emit sensitive or restricted-only fields into bundled snapshots.
function sanitizeProject(item: RawProject) {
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
    cover_image_url: item.cover_image_url ?? null,
    translations,
  };
}

function sanitizeNote(item: RawNote) {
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

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    throw new Error(`Snapshot fetch failed (${response.status}): ${url}`);
  }
  const envelope = (await response.json()) as { data: T };
  return envelope.data;
}

async function main() {
  const apiUrl = (process.env.SNAPSHOT_API_URL ?? '').trim().replace(/\/+$/, '');
  mkdirSync(path.dirname(outputPath), { recursive: true });

  if (!apiUrl) {
    const seed = JSON.parse(readFileSync(seedPath, 'utf-8')) as Record<string, unknown>;
    writeFileSync(outputPath, `${JSON.stringify(seed, null, 2)}\n`, 'utf-8');
    console.log('[build-snapshot] SNAPSHOT_API_URL not set; copied snapshot.seed.json');
    return;
  }

  try {
    const [projects, notes, settings] = await Promise.all([
      fetchJson<RawProject[]>(`${apiUrl}/api/v1/projects`),
      fetchJson<RawNote[]>(`${apiUrl}/api/v1/notes`),
      fetchJson<Record<string, unknown>>(`${apiUrl}/api/v1/settings/public`),
    ]);

    const snapshot = {
      generated_at: new Date().toISOString(),
      source: 'api',
      projects: projects.filter((p) => p.status !== 'draft').map(sanitizeProject),
      notes: notes.map(sanitizeNote),
      settings: {
        cv: settings?.cv ?? null,
        profile: settings?.profile ?? null,
      },
    };

    writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf-8');
    console.log(
      `[build-snapshot] Wrote ${snapshot.projects.length} projects & ${snapshot.notes.length} notes from API`,
    );
  } catch (err) {
    console.warn('[build-snapshot] Falling back to snapshot.seed.json:', err);
    const seed = JSON.parse(readFileSync(seedPath, 'utf-8')) as Record<string, unknown>;
    writeFileSync(outputPath, `${JSON.stringify(seed, null, 2)}\n`, 'utf-8');
  }
}

main();
