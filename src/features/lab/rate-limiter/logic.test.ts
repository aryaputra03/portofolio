import {
  DEFAULT_RATE_LIMITER_PARAMS,
  simulateTokenBucket,
} from '@/features/lab/rate-limiter/logic';

describe('simulateTokenBucket (P6-T02, FR-10)', () => {
  it('is deterministic for the same seed and parameters', () => {
    const a = simulateTokenBucket(DEFAULT_RATE_LIMITER_PARAMS);
    const b = simulateTokenBucket(DEFAULT_RATE_LIMITER_PARAMS);

    expect(a).toEqual(b);
    expect(a.ticks).toHaveLength(20);
    expect(a.totalAccepted + a.totalRejected).toBe(a.totalArrivals);
  });

  it('rejects more requests when traffic greatly exceeds refill rate and bucket size', () => {
    const generous = simulateTokenBucket({
      requestRate: 6,
      bucketSize: 30,
      refillRate: 20,
    });
    const strict = simulateTokenBucket({
      requestRate: 28,
      bucketSize: 2,
      refillRate: 4,
    });

    expect(strict.totalRejected).toBeGreaterThan(generous.totalRejected);
    expect(generous.totalRejected).toBe(0);
    expect(strict.avgLatencyMs).toBeGreaterThanOrEqual(18);
  });
});
