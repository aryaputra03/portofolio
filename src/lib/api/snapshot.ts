import seedSnapshot from '@/data/snapshot.seed.json';
import type { SnapshotData } from '@/lib/api/types';

// Statically bundled fallback so `/` and `/projects` render immediately during API cold start (03 §3, NFR-03).
export function getBundledSnapshot(): SnapshotData {
  return seedSnapshot as SnapshotData;
}
