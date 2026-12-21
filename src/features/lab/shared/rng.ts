/**
 * Deterministic Mulberry32 PRNG used across client-side Lab simulations.
 * Avoids `Math.random()` so unit tests and static summaries remain reproducible.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sample from N(mean, stdDev) using Box-Muller transform.
 */
export function sampleNormal(rng: () => number, mean: number, stdDev: number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * stdDev;
}

/**
 * Sample Poisson(lambda) using Knuth's algorithm (suitable for lambda <= ~40).
 */
export function samplePoisson(rng: () => number, lambda: number): number {
  if (lambda <= 0) {
    return 0;
  }

  const limit = Math.exp(-lambda);
  let k = 0;
  let product = 1;

  do {
    k += 1;
    product *= rng();
  } while (product > limit && k < 200);

  return Math.max(0, k - 1);
}
