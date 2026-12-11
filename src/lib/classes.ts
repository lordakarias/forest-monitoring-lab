/** The six IPCC land-use categories used by the lab. Their order is their numeric code (0–5). */
export interface LandClass {
  id: ClassId;
  name: string;
  short: string;
  color: string;
}

export type ClassId = 0 | 1 | 2 | 3 | 4 | 5;

export const CLASSES: LandClass[] = [
  { id: 0, name: 'Forest land', short: 'Forest', color: '#2e6b3a' },
  { id: 1, name: 'Cropland', short: 'Crop', color: '#d8b24a' },
  { id: 2, name: 'Grassland', short: 'Grass', color: '#a9c56b' },
  { id: 3, name: 'Wetland', short: 'Wetland', color: '#3a7fc6' },
  { id: 4, name: 'Settlement', short: 'Settle.', color: '#c4523a' },
  { id: 5, name: 'Other land', short: 'Other', color: '#a8957c' },
];

export const K = CLASSES.length;

/**
 * Which classes a classifier (or an interpreter) most often confuses with each class.
 * Forest is mostly confused with grassland (open woodland), cropland with grassland, and so on.
 */
export const CONFUSED_WITH: Record<ClassId, ClassId[]> = {
  0: [2, 1],
  1: [2, 5],
  2: [1, 0, 5],
  3: [2, 0],
  4: [5, 1],
  5: [1, 2],
};

/** Convert "#rrggbb" to [r, g, b]. */
export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
