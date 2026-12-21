import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildPrerenderRoutes,
  buildRobotsTxt,
  buildSitemapXml,
  normalizeSiteUrl,
  renderPrerenderHtml,
  sanitizePrerenderNote,
  sanitizePrerenderProject,
  type PrerenderNote,
  type PrerenderProject,
} from './prerender-core.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');
const generatedSnapshotPath = path.join(rootDir, 'src/data/snapshot.generated.json');
const seedSnapshotPath = path.join(rootDir, 'src/data/snapshot.seed.json');

function loadSnapshot(): {
  generated_at?: string;
  projects: PrerenderProject[];
  notes: PrerenderNote[];
} {
  const snapshotPath = existsSync(generatedSnapshotPath) ? generatedSnapshotPath : seedSnapshotPath;
  const raw = JSON.parse(readFileSync(snapshotPath, 'utf-8')) as {
    generated_at?: string;
    projects?: Record<string, unknown>[];
    notes?: Record<string, unknown>[];
  };

  const projects = (raw.projects ?? [])
    .map(sanitizePrerenderProject)
    .filter((item): item is PrerenderProject => item !== null);
  const notes = (raw.notes ?? [])
    .map(sanitizePrerenderNote)
    .filter((item): item is PrerenderNote => item !== null);

  return {
    generated_at: raw.generated_at,
    projects,
    notes,
  };
}

function main() {
  if (!existsSync(templatePath)) {
    throw new Error('[prerender] dist/index.html not found. Run vite build first.');
  }

  const siteUrl = normalizeSiteUrl(process.env.SITE_URL ?? process.env.VITE_SITE_URL);
  const templateHtml = readFileSync(templatePath, 'utf-8');
  const snapshot = loadSnapshot();
  const routes = buildPrerenderRoutes(snapshot, siteUrl);

  for (const route of routes) {
    const outDir = path.join(distDir, route.locale, route.subpath.replace(/^\/+/, ''));
    mkdirSync(outDir, { recursive: true });
    const html = renderPrerenderHtml(templateHtml, route, siteUrl);
    writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
  }

  writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(routes, siteUrl), 'utf-8');
  writeFileSync(path.join(distDir, 'robots.txt'), buildRobotsTxt(siteUrl), 'utf-8');

  console.log(
    `[prerender] Generated ${routes.length} HTML routes, sitemap.xml, and robots.txt for ${siteUrl}`,
  );
}

main();
