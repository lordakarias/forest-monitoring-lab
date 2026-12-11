import { CELL_HA, N, type Landscape } from './landscape';

export type Season = 'dry' | 'year' | 'wet';

export const SEASONS: Record<Season, { label: string; ethiopia: string; greenness: number; cloudLine: number }> = {
  dry: { label: 'Dry season', ethiopia: 'Bega, Oct–Jan', greenness: 0.3, cloudLine: 0.9 },
  year: { label: 'Whole year', ethiopia: 'Jan–Dec', greenness: 0.6, cloudLine: 0.74 },
  wet: { label: 'Rainy season', ethiopia: 'Kiremt, Jun–Sep', greenness: 0.9, cloudLine: 0.56 },
};

export interface MosaicOptions {
  season: Season;
  cloudMask: boolean;
}

export interface Mosaic {
  /** 1 where every scene was cloudy: masked to "no data", or still white if masking is off. */
  problem: Uint8Array;
  /** Share of the area with a problem (0–1). */
  problemShare: number;
  problemHa: number;
}

/** Which cells could not be seen clearly in any scene of the chosen period. */
export function makeMosaic(land: Landscape, opt: MosaicOptions): Mosaic {
  const line = SEASONS[opt.season].cloudLine;
  const problem = new Uint8Array(N);
  let n = 0;
  for (let i = 0; i < N; i++) {
    if (land.cloud[i] > line) { problem[i] = 1; n++; }
  }
  return { problem, problemShare: n / N, problemHa: n * CELL_HA };
}
