/**
 * Error matrix and stratified (bias-corrected) area estimation, following
 * Olofsson et al. (2014), "Good practices for estimating area and assessing accuracy of land change",
 * Remote Sensing of Environment 148: 42–57. This is also what SEPAL's analysis tool reports.
 *
 * Conventions (the same as SEPAL's output):
 *   rows    i = MAP class (the strata)
 *   columns j = REFERENCE class (what the interpreter saw)
 */

/** Count sample points in each (map class, reference class) box. */
export function errorMatrix(mapClass: number[], refClass: number[], k: number): number[][] {
  const M = Array.from({ length: k }, () => new Array(k).fill(0));
  mapClass.forEach((m, n) => { M[m][refClass[n]]++; });
  return M;
}

export interface AreaEstimate {
  /** Wᵢ: share of the map in each map class. */
  W: number[];
  /** nᵢ·: sample points in each map class (row totals). */
  nRow: number[];
  /** p̂ᵢⱼ = Wᵢ · nᵢⱼ / nᵢ· : estimated share of the whole area in box (i, j). */
  p: number[][];
  /** p̂·ⱼ: estimated share of the area that really is class j (column sums of p). */
  share: number[];
  /** Estimated area of each class, in the same unit as totalArea. */
  area: number[];
  /** Standard error of each share. */
  seShare: number[];
  /** Standard error of each area. */
  seArea: number[];
  /** Half-width of the confidence interval of each area (z × SE). */
  ci: number[];
  /** User's accuracy of each map class: nᵢᵢ / nᵢ· (NaN if no points). */
  UA: number[];
  /** Producer's accuracy of each class, area-weighted: p̂ⱼⱼ / p̂·ⱼ. */
  PA: number[];
  /** Overall accuracy: Σ p̂ⱼⱼ. */
  OA: number;
}

/**
 * Bias-corrected ("adjusted") area with confidence intervals.
 * @param M         error matrix (rows: map, columns: reference)
 * @param mapArea   area of each map class from pixel counting (any unit)
 * @param totalArea total area (same unit as mapArea)
 * @param z         1.96 for a 95% interval, 1.645 for 90%
 */
export function stratifiedEstimate(M: number[][], mapArea: number[], totalArea: number, z = 1.96): AreaEstimate {
  const k = M.length;
  const sumMap = mapArea.reduce((a, b) => a + b, 0);
  const W = mapArea.map(a => a / sumMap);
  const nRow = M.map(row => row.reduce((a, b) => a + b, 0));
  const p = M.map((row, i) => row.map(nij => (nRow[i] ? (W[i] * nij) / nRow[i] : 0)));
  const share = Array.from({ length: k }, (_, j) => p.reduce((a, row) => a + row[j], 0));
  const seShare = Array.from({ length: k }, (_, j) => {
    let v = 0;
    for (let i = 0; i < k; i++) {
      if (nRow[i] < 2) continue;
      const q = M[i][j] / nRow[i];
      v += (W[i] * W[i] * q * (1 - q)) / (nRow[i] - 1);
    }
    return Math.sqrt(v);
  });
  const area = share.map(s => s * totalArea);
  const seArea = seShare.map(s => s * totalArea);
  const UA = M.map((row, i) => (nRow[i] ? row[i] / nRow[i] : NaN));
  const PA = share.map((s, j) => (s > 0 ? p[j][j] / s : NaN));
  const OA = p.reduce((a, row, i) => a + row[i], 0);
  return { W, nRow, p, share, area, seShare, seArea, ci: seArea.map(s => z * s), UA, PA, OA };
}
