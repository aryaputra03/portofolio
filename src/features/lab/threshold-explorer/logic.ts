import { createSeededRng, sampleNormal } from '@/features/lab/shared/rng';

export interface ScoreSample {
  score: number; // [0.01, 0.99]
  label: 0 | 1;
}

export interface HistogramBin {
  start: number;
  end: number;
  negatives: number;
  positives: number;
}

export interface ThresholdMetrics {
  threshold: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  precision: number;
  recall: number;
  f1: number;
}

export const DEFAULT_THRESHOLD = 0.5;
export const DEFAULT_DATASET_SEED = 20260401;

function clampScore(value: number): number {
  return Math.min(0.99, Math.max(0.01, value));
}

/**
 * Pure deterministic synthetic binary dataset generator (P6-T02, FR-10).
 */
export function generateSyntheticDataset(
  countPerClass = 100,
  seed = DEFAULT_DATASET_SEED,
): ScoreSample[] {
  const rng = createSeededRng(seed);
  const samples: ScoreSample[] = [];

  for (let i = 0; i < countPerClass; i += 1) {
    samples.push({ score: clampScore(sampleNormal(rng, 0.34, 0.16)), label: 0 });
  }

  for (let i = 0; i < countPerClass; i += 1) {
    samples.push({ score: clampScore(sampleNormal(rng, 0.68, 0.16)), label: 1 });
  }

  return samples;
}

export function buildScoreHistogram(samples: ScoreSample[], binsCount = 10): HistogramBin[] {
  const bins: HistogramBin[] = Array.from({ length: binsCount }, (_, idx) => ({
    start: idx / binsCount,
    end: (idx + 1) / binsCount,
    negatives: 0,
    positives: 0,
  }));

  for (const sample of samples) {
    const rawIndex = Math.floor(sample.score * binsCount);
    const index = Math.min(binsCount - 1, Math.max(0, rawIndex));
    if (sample.label === 1) {
      bins[index].positives += 1;
    } else {
      bins[index].negatives += 1;
    }
  }

  return bins;
}

/**
 * Evaluate binary confusion matrix and Precision/Recall/F1 at a decision threshold.
 */
export function evaluateThreshold(samples: ScoreSample[], rawThreshold: number): ThresholdMetrics {
  const threshold = Math.min(1, Math.max(0, Number(rawThreshold.toFixed(2))));
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;

  for (const sample of samples) {
    const predictedPositive = sample.score >= threshold;
    if (predictedPositive && sample.label === 1) {
      tp += 1;
    } else if (predictedPositive && sample.label === 0) {
      fp += 1;
    } else if (!predictedPositive && sample.label === 1) {
      fn += 1;
    } else {
      tn += 1;
    }
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { threshold, tp, fp, fn, tn, precision, recall, f1 };
}
