import { fbm, hash2 } from './rng';
import type { ClassId } from './classes';

/** The simulated area of interest: 240 × 160 cells, each 1 ha. */
export const W = 240;
export const H = 160;
export const N = W * H;
export const CELL_HA = 1;
export const TOTAL_HA = N * CELL_HA;

export interface Landscape {
  /** The true land use of every cell. Only the simulator knows it; in real life nobody does. */
  truth: Uint8Array;
  /** Fine texture for drawing (0–1). */
  tex: Float32Array;
  /** How cloudy each cell tends to be (0–1). */
  cloud: Float32Array;
}

function quantile(values: number[], q: number): number {
  const s = values.slice().sort((a, b) => a - b);
  return s[Math.floor(q * (s.length - 1))];
}

/** Build the landscape: a river and a lake, a town, highland rock, forest and fields. */
export function makeLandscape(seed = 7): Landscape {
  const truth = new Uint8Array(N);
  const tex = new Float32Array(N);
  const cloud = new Float32Array(N);
  const elev = new Float32Array(N);
  const forestScore = new Float32Array(N);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      elev[i] = fbm(x / 60, y / 60, seed, 5);
      tex[i] = hash2(x, y, seed + 3) * 0.3 + fbm(x / 4, y / 4, seed + 8, 2) * 0.7;
      cloud[i] = fbm(x / 26, y / 26, seed + 31, 4);
      forestScore[i] = fbm(x / 30, y / 30, seed + 23, 5) * 0.7 + elev[i] * 0.45;
    }
  }
  const rockLine = quantile(Array.from(elev), 0.955);

  const free: number[] = [];
  for (let y = 0; y < H; y++) {
    const riverX = W * 0.62 + Math.sin(y / 19) * 14 + (fbm(0.5, y / 30, seed + 5, 3) - 0.5) * 30;
    const riverW = 1.4 + (y / H) * 1.2;
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const lake = ((x - 42) / 17) ** 2 + ((y - 32) / 9.5) ** 2 + (fbm(x / 7, y / 7, seed + 4, 2) - 0.5) * 0.9;
      const town = ((x - 172) ** 2) / 1.7 + (y - 126) ** 2;
      let c: ClassId | -1 = -1;
      if (Math.abs(x - riverX) < riverW || lake < 1.25) c = 3;
      else if (town < 95 && hash2(x >> 1, y >> 1, seed + 9) > 0.25) c = 4;
      else if (elev[i] > rockLine) c = 5;
      truth[i] = c === -1 ? 255 : c;
      if (c === -1) free.push(i);
    }
  }

  const forestLine = quantile(free.map(i => forestScore[i]), 0.6);
  for (const i of free) {
    const x = i % W, y = (i / W) | 0;
    if (forestScore[i] > forestLine) { truth[i] = 0; continue; }
    // Fields: irregular blocks, each cropland or grassland as a whole.
    const fx = Math.floor((x + fbm(x / 20, y / 20, seed + 3, 2) * 6) / 8);
    const fy = Math.floor((y + fbm(x / 20, y / 20, seed + 13, 2) * 5) / 6);
    const h = hash2(fx, fy, seed + 11);
    truth[i] = h < 0.55 ? 1 : h < 0.97 ? 2 : 5;
  }
  return { truth, tex, cloud };
}

/** Count the cells of each class in a class layer. */
export function countClasses(layer: Uint8Array, k = 6): number[] {
  const out = new Array(k).fill(0);
  for (let i = 0; i < layer.length; i++) if (layer[i] < k) out[layer[i]]++;
  return out;
}
