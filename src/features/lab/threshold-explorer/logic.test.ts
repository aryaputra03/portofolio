import {
  buildScoreHistogram,
  evaluateThreshold,
  generateSyntheticDataset,
} from '@/features/lab/threshold-explorer/logic';

describe('threshold-explorer logic (P6-T02, FR-10)', () => {
  it('generates a deterministic 200-sample dataset bounded to [0.01, 0.99]', () => {
    const ds1 = generateSyntheticDataset();
    const ds2 = generateSyntheticDataset();

    expect(ds1).toEqual(ds2);
    expect(ds1).toHaveLength(200);
    for (const sample of ds1) {
      expect(sample.score).toBeGreaterThanOrEqual(0.01);
      expect(sample.score).toBeLessThanOrEqual(0.99);
    }

    const histogram = buildScoreHistogram(ds1, 10);
    const total = histogram.reduce((acc, bin) => acc + bin.negatives + bin.positives, 0);
    expect(total).toBe(200);
  });

  it('computes exact confusion matrix and handles extreme thresholds safely', () => {
    const ds = generateSyntheticDataset();

    const low = evaluateThreshold(ds, 0);
    expect(low.tp).toBe(100);
    expect(low.fp).toBe(100);
    expect(low.fn).toBe(0);
    expect(low.tn).toBe(0);
    expect(low.recall).toBe(1);
    expect(low.precision).toBeCloseTo(0.5);

    const high = evaluateThreshold(ds, 1);
    expect(high.tp).toBe(0);
    expect(high.fp).toBe(0);
    expect(high.fn).toBe(100);
    expect(high.tn).toBe(100);
    expect(high.precision).toBe(0);
    expect(high.recall).toBe(0);
    expect(high.f1).toBe(0);

    const mid = evaluateThreshold(ds, 0.5);
    expect(mid.tp + mid.fp + mid.fn + mid.tn).toBe(200);
    expect(mid.f1).toBeGreaterThan(0.75);
  });
});
