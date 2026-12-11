/**
 * Small, repeatable random-number tools.
 * "Repeatable" matters: the same seed always gives the same landscape and the same sample,
 * so a trainer and trainees see exactly the same numbers.
 */

/** A seeded random generator. Each call returns a number from 0 (included) to 1 (excluded). */
export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed "random" number for a position (x, y) and a seed: same inputs, same output. */
export function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul((seed | 0) ^ 0x165667b1, 0x27d4eb2d);
  h = Math.imul(h ^ (x | 0), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13) ^ (y | 0), 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Smooth noise: nearby positions get similar values. Used to draw natural-looking patches. */
export function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Several layers of smooth noise added together ("fractal" noise): big shapes plus fine detail. */
export function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let total = 0, amp = 0.5, freq = 1, norm = 0;
  for (let o = 0; o < octaves; o++) {
    total += amp * valueNoise(x * freq, y * freq, seed + o * 17);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return total / norm;
}

/** Pick `m` different items from `items` at random (partial Fisher–Yates shuffle). */
export function pickRandom<T>(items: T[], m: number, rand: () => number): T[] {
  const a = items.slice();
  const k = Math.min(m, a.length);
  for (let j = 0; j < k; j++) {
    const q = j + Math.floor(rand() * (a.length - j));
    [a[j], a[q]] = [a[q], a[j]];
  }
  return a.slice(0, k);
}
