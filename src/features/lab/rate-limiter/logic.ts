import { createSeededRng, samplePoisson } from '@/features/lab/shared/rng';

export interface RateLimiterParams {
  requestRate: number; // average requests per second (1..30)
  bucketSize: number; // maximum burst tokens (1..40)
  refillRate: number; // tokens added per second (1..25)
  seed?: number;
  durationSeconds?: number;
}

export interface RateLimiterTick {
  second: number;
  arrivals: number;
  accepted: number;
  rejected: number;
}

export interface RateLimiterResult {
  ticks: RateLimiterTick[];
  totalArrivals: number;
  totalAccepted: number;
  totalRejected: number;
  avgLatencyMs: number;
  maxSecondTotal: number;
}

export const DEFAULT_RATE_LIMITER_PARAMS: Required<
  Pick<RateLimiterParams, 'requestRate' | 'bucketSize' | 'refillRate' | 'seed' | 'durationSeconds'>
> = {
  requestRate: 12,
  bucketSize: 10,
  refillRate: 8,
  seed: 20261222,
  durationSeconds: 20,
};

const BASE_LATENCY_MS = 18;
const MAX_PRESSURE_PENALTY_MS = 42;

/**
 * Pure, deterministic discrete-event token bucket simulation (P6-T02, FR-10).
 */
export function simulateTokenBucket(params: RateLimiterParams): RateLimiterResult {
  const requestRate = Math.max(1, Math.min(30, Math.round(params.requestRate)));
  const bucketSize = Math.max(1, Math.min(40, Math.round(params.bucketSize)));
  const refillRate = Math.max(1, Math.min(25, Math.round(params.refillRate)));
  const durationSeconds = Math.max(1, params.durationSeconds ?? 20);
  const rng = createSeededRng(params.seed ?? DEFAULT_RATE_LIMITER_PARAMS.seed);

  let tokens = bucketSize;
  let totalArrivals = 0;
  let totalAccepted = 0;
  let totalRejected = 0;
  let latencySum = 0;
  let maxSecondTotal = 1;

  const ticks: RateLimiterTick[] = [];

  for (let sec = 1; sec <= durationSeconds; sec += 1) {
    const arrivals = samplePoisson(rng, requestRate);
    let accepted = 0;
    let rejected = 0;

    // Evenly space arrivals inside the second for smooth, repeatable refill steps.
    const dt = arrivals > 0 ? 1 / arrivals : 1;

    if (arrivals === 0) {
      tokens = Math.min(bucketSize, tokens + refillRate);
    } else {
      for (let i = 0; i < arrivals; i += 1) {
        tokens = Math.min(bucketSize, tokens + refillRate * dt);
        if (tokens >= 1) {
          tokens -= 1;
          accepted += 1;
          const pressure = 1 - tokens / bucketSize;
          latencySum += BASE_LATENCY_MS + pressure * MAX_PRESSURE_PENALTY_MS;
        } else {
          rejected += 1;
        }
      }
    }

    totalArrivals += arrivals;
    totalAccepted += accepted;
    totalRejected += rejected;
    if (arrivals > maxSecondTotal) {
      maxSecondTotal = arrivals;
    }

    ticks.push({ second: sec, arrivals, accepted, rejected });
  }

  return {
    ticks,
    totalArrivals,
    totalAccepted,
    totalRejected,
    avgLatencyMs: totalAccepted > 0 ? Math.round(latencySum / totalAccepted) : 0,
    maxSecondTotal,
  };
}
