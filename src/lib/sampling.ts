import type { ClassId } from './classes';
import { mulberry32, pickRandom } from './rng';

export type AllocScheme = 'propMin' | 'prop' | 'equal';

export const ALLOC_LABELS: Record<AllocScheme, string> = {
  propMin: 'Proportional, with a minimum',
  prop: 'Proportional to area',
  equal: 'Equal per class',
};

/**
 * Total sample size for stratified random sampling (Olofsson et al. 2014; Cochran 1977):
 *   n = ( Σ Wᵢ·Sᵢ / S(Ô) )²,  with  Sᵢ = √(Uᵢ·(1 − Uᵢ))
 * Wᵢ = map area share of class i, Uᵢ = its expected user's accuracy,
 * S(Ô) = the standard error you accept for overall accuracy (SEPAL's default is 0.01).
 */
export function olofssonSampleSize(W: number[], U: number[], targetSE: number): number {
  const sum = W.reduce((acc, w, i) => acc + w * Math.sqrt(U[i] * (1 - U[i])), 0);
  return Math.ceil((sum / targetSE) ** 2);
}

/**
 * Split n sample points among the strata (the map classes).
 *  - propMin: proportional to area, but never fewer than `minN` (as in SEPAL's design tool).
 *             The total can then be larger than n.
 *  - prop:    proportional to area only. Small classes may get very few points.
 *  - equal:   the same number for every class.
 * No stratum gets more points than it has cells.
 */
export function allocate(n: number, W: number[], cells: number[], scheme: AllocScheme, minN: number): number[] {
  const K = W.length;
  return W.map((w, i) => {
    let v: number;
    if (scheme === 'equal') v = Math.round(n / K);
    else if (scheme === 'prop') v = Math.round(n * w);
    else v = Math.max(minN, Math.round(n * w));
    return Math.min(v, cells[i]);
  });
}

export interface SamplePoint {
  /** Sample number, from 1. This is the PLOTID you would see in CEO. */
  id: number;
  /** Cell index in the map. */
  i: number;
  /** The class the map gives this point: carried along from Earth Engine to CEO. */
  mapClass: ClassId;
}

/** Stratified random sample: nh[c] random cells from map class c (like ee.Image.stratifiedSample). */
export function drawStratified(map: Uint8Array, nh: number[], seed: number): SamplePoint[] {
  const rand = mulberry32(seed);
  const byClass: number[][] = nh.map(() => []);
  for (let i = 0; i < map.length; i++) if (map[i] < nh.length) byClass[map[i]].push(i);
  const out: SamplePoint[] = [];
  byClass.forEach((cells, c) => {
    for (const i of pickRandom(cells, nh[c], rand)) out.push({ id: 0, i, mapClass: c as ClassId });
  });
  // Shuffle the order so interpreters don't see the strata one after another.
  const shuffled = pickRandom(out, out.length, rand);
  shuffled.forEach((p, k) => { p.id = k + 1; });
  return shuffled;
}
