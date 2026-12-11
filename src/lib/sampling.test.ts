import { describe, expect, it } from 'vitest';
import { allocate, drawStratified, olofssonSampleSize } from './sampling';

describe('olofssonSampleSize', () => {
  it('matches a hand calculation', () => {
    // W = map shares, U = expected user's accuracies, target SE of overall accuracy = 0.01
    expect(olofssonSampleSize([0.02, 0.015, 0.32, 0.645], [0.7, 0.6, 0.9, 0.95], 0.01)).toBe(641);
  });
  it('needs 4× the points to halve the standard error', () => {
    const a = olofssonSampleSize([0.5, 0.5], [0.8, 0.8], 0.02);
    const b = olofssonSampleSize([0.5, 0.5], [0.8, 0.8], 0.01);
    expect(b).toBe(a * 4);
  });
});

describe('allocate', () => {
  const W = [0.9, 0.08, 0.02];
  const cells = [9000, 800, 200];
  it('proportional with a minimum lifts small classes', () => {
    expect(allocate(500, W, cells, 'propMin', 50)).toEqual([450, 50, 50]);
  });
  it('proportional only follows the area', () => {
    expect(allocate(500, W, cells, 'prop', 50)).toEqual([450, 40, 10]);
  });
  it('equal splits evenly', () => {
    expect(allocate(300, W, cells, 'equal', 0)).toEqual([100, 100, 100]);
  });
  it('never asks for more points than a class has cells', () => {
    expect(allocate(500, W, [9000, 800, 20], 'propMin', 50)).toEqual([450, 50, 20]);
  });
});

describe('drawStratified', () => {
  it('draws the requested number of points from each class, without repeats', () => {
    const map = new Uint8Array(1000).map((_, i) => (i < 900 ? 0 : 1));
    const pts = drawStratified(map, [30, 20], 1);
    expect(pts.filter(p => p.mapClass === 0).length).toBe(30);
    expect(pts.filter(p => p.mapClass === 1).length).toBe(20);
    expect(new Set(pts.map(p => p.i)).size).toBe(50);
    pts.forEach(p => expect(map[p.i]).toBe(p.mapClass));
  });
});
