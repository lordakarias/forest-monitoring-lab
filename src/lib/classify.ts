import { CONFUSED_WITH, K, type ClassId } from './classes';
import { H, N, W, type Landscape } from './landscape';
import type { Mosaic } from './mosaic';
import { fbm, hash2, mulberry32, pickRandom } from './rng';

export type Algorithm = 'rf' | 'cart' | 'mindist';

export const ALGORITHMS: Record<Algorithm, { label: string; factor: number; note: string }> = {
  rf: { label: 'Random Forest', factor: 1, note: 'Many decision trees vote. Usually the most accurate choice.' },
  cart: { label: 'CART', factor: 1.3, note: 'One decision tree. Fast, but less stable.' },
  mindist: { label: 'Minimum distance', factor: 1.7, note: 'Assigns each pixel to the nearest class average. Simple, often weak.' },
};

export interface ClassifyOptions {
  trainPerClass: number;
  algorithm: Algorithm;
  seed: number;
}

export interface TrainingPoint {
  i: number;
  c: ClassId;
}

export interface Classification {
  map: Uint8Array;
  train: TrainingPoint[];
  /** Share of cells the map got wrong (the simulator can check this; you can't in real life). */
  trueError: number;
}

/** How hard each class is to map (1 = average). */
const DIFFICULTY = [0.8, 1.2, 1.45, 0.55, 1.0, 1.3];

/**
 * Simulate a supervised classification.
 * We don't run a real Random Forest here. Instead the map copies the truth and makes mistakes
 * the way real classifiers do: more mistakes with fewer training points, near class borders,
 * between similar classes, and where the mosaic had clouds.
 */
export function classify(land: Landscape, mosaic: Mosaic, opt: ClassifyOptions): Classification {
  const { truth } = land;
  const rand = mulberry32(opt.seed * 31 + opt.trainPerClass);

  // Training points: random cells of each true class (like points an analyst draws).
  const byClass: number[][] = Array.from({ length: K }, () => []);
  for (let i = 0; i < N; i++) byClass[truth[i]].push(i);
  const train: TrainingPoint[] = [];
  byClass.forEach((cells, c) => pickRandom(cells, opt.trainPerClass, rand).forEach(i => train.push({ i, c: c as ClassId })));

  // Base error rate: falls as training points increase.
  const base = ALGORITHMS[opt.algorithm].factor * (0.025 + 0.6 / Math.sqrt(opt.trainPerClass));

  const map = new Uint8Array(N);
  let wrong = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const c = truth[i] as ClassId;
      // How mixed is the neighbourhood? Borders are harder.
      let differ = 0, other = -1;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const t = truth[yy * W + xx];
        if (t !== c) { differ++; other = t; }
      }
      const border = differ / 24;
      let pErr = base * DIFFICULTY[c] * (0.45 + 1.7 * border);
      if (mosaic.problem[i]) pErr = Math.max(pErr, 0.45);
      // Smooth noise makes mistakes come in patches, as they do in real maps.
      const patchy = fbm(x / 5, y / 5, opt.seed + 101, 3);
      let out: ClassId = c;
      if (patchy < pErr) {
        const options = CONFUSED_WITH[c];
        out = other >= 0 && options.includes(other as ClassId) && hash2(x, y, 5) < 0.7
          ? (other as ClassId)
          : options[Math.floor(hash2(x, y, opt.seed + 7) * options.length)];
        wrong++;
      }
      map[i] = out;
    }
  }
  return { map, train, trueError: wrong / N };
}
