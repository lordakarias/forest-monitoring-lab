import { describe, expect, it } from 'vitest';
import { errorMatrix, stratifiedEstimate } from './estimate';

// The worked example of Olofsson et al. (2014): deforestation, forest gain, stable forest, stable non-forest.
const M = [
  [66, 0, 1, 2],
  [0, 55, 0, 1],
  [5, 8, 153, 9],
  [4, 12, 11, 313],
];
const mapArea = [200000, 150000, 3200000, 6450000];
const total = 10000000;

describe('stratifiedEstimate', () => {
  const e = stratifiedEstimate(M, mapArea, total);

  it('turns map areas into weights', () => {
    expect(e.W).toEqual([0.02, 0.015, 0.32, 0.645]);
  });

  it('gives the bias-corrected area of each class', () => {
    const expected = [358615.3, 521254.2, 3009289.3, 6110841.2];
    e.area.forEach((a, j) => expect(a).toBeCloseTo(expected[j], 0));
  });

  it('gives 95% confidence intervals', () => {
    const expected = [108857.9, 161065.8, 199098.0, 213507.6];
    e.ci.forEach((c, j) => expect(c).toBeCloseTo(expected[j], 0));
  });

  it('gives user, producer and overall accuracy', () => {
    expect(e.UA[0]).toBeCloseTo(0.956522, 5);
    expect(e.PA[0]).toBeCloseTo(0.533453, 5);
    expect(e.OA).toBeCloseTo(0.907413, 5);
  });

  it('keeps the total area: the shares add up to 1', () => {
    expect(e.share.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });
});

describe('errorMatrix', () => {
  it('puts each point in the box of its map class (row) and reference class (column)', () => {
    // map: forest, forest, non-forest, non-forest — reference: forest, non-forest, forest, non-forest
    expect(errorMatrix([0, 0, 1, 1], [0, 1, 0, 1], 2)).toEqual([[1, 1], [1, 1]]);
  });
});
