import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../dist/assets');

if (!existsSync(assetsDir)) {
  throw new Error('[check-bundle] dist/assets does not exist. Run vite build first.');
}

const files = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
const mainEntry = files.find((f) => f.startsWith('index-'));
const labChunk = files.find((f) => f.startsWith('LabPage-'));
const adminChunk = files.find((f) => f.startsWith('AdminApp-'));

if (!mainEntry || !labChunk || !adminChunk) {
  throw new Error(
    `[check-bundle] Expected split chunks index-*, LabPage-*, AdminApp-*, got: ${files.join(', ')}`,
  );
}

const mainCode = readFileSync(path.join(assetsDir, mainEntry), 'utf-8');
const adminCode = readFileSync(path.join(assetsDir, adminChunk), 'utf-8');
const labCode = readFileSync(path.join(assetsDir, labChunk), 'utf-8');

// Verify heavy/private modules never leak into the initial home bundle (NFR-02).
const forbiddenMarkers = [
  { label: 'lab token bucket logic', pattern: 'simulateRateLimiter' },
  { label: 'lab threshold explorer route text', pattern: 'ThresholdExplorer' },
  { label: 'admin API login endpoint', pattern: '/api/v1/admin/login' },
  { label: 'admin projects endpoint', pattern: '/api/v1/admin/projects' },
  { label: 'admin export endpoint', pattern: '/api/v1/admin/export' },
  { label: 'admin projects CMS route', pattern: '/admin/projects' },
];

const violations = forbiddenMarkers.filter((m) => mainCode.includes(m.pattern));
if (violations.length > 0) {
  throw new Error(
    `[check-bundle] NFR-02 violation — found lazy modules in ${mainEntry}: ${violations.map((v) => v.label).join(', ')}`,
  );
}

// Sanity check that the markers actually live in the lazy chunks (prevents dead-string checks).
if (!adminCode.includes('/api/v1/admin/login') || !adminCode.includes('/admin/projects')) {
  throw new Error(`[check-bundle] Expected admin routes/endpoints inside ${adminChunk}`);
}
if (!labCode.includes('200') || labCode.length < 1_000) {
  throw new Error(`[check-bundle] Unexpectedly small lab chunk ${labChunk}`);
}

// Guard against accidental restricted/internal field leakage in generated snapshot (NFR-06/FR-09).
const snapshotPath = path.resolve(__dirname, '../src/data/snapshot.generated.json');
if (existsSync(snapshotPath)) {
  const snapshotRaw = JSON.parse(readFileSync(snapshotPath, 'utf-8')) as {
    projects?: Array<Record<string, unknown>>;
  };
  const forbiddenSnapshotKeys = [
    'context',
    'architecture',
    'tradeoffs',
    'results',
    'metrics',
    'repo_url',
    'demo_url',
    'ip_hash',
    'internal_notes',
  ];
  for (const project of snapshotRaw.projects ?? []) {
    for (const key of forbiddenSnapshotKeys) {
      if (key in project) {
        throw new Error(
          `[check-bundle] Snapshot safety violation — key "${key}" found in project "${String(project.slug)}"`,
        );
      }
    }
    const translations = (project.translations ?? {}) as Record<string, Record<string, unknown>>;
    for (const [locale, t] of Object.entries(translations)) {
      for (const key of forbiddenSnapshotKeys) {
        if (t && key in t) {
          throw new Error(
            `[check-bundle] Snapshot safety violation — key "${key}" found in ${String(project.slug)}.translations.${locale}`,
          );
        }
      }
    }
  }
}

console.log(`[check-bundle] PASS: ${mainEntry} isolated from ${labChunk} and ${adminChunk}`);
