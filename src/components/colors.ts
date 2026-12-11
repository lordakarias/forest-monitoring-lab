import { CLASSES, hexToRgb } from '../lib/classes';
import { H, W, type Landscape } from '../lib/landscape';
import { SEASONS, type Mosaic, type Season } from '../lib/mosaic';
import { fbm, hash2 } from '../lib/rng';

type RGB = [number, number, number];
const CLASS_RGB = CLASSES.map(c => hexToRgb(c.color));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** What the ground looks like in a natural-colour image, for a class and a greenness (0 dry – 1 wet). */
export function natural(c: number, x: number, y: number, tex: number, green: number): RGB {
  const field = hash2(Math.floor(x / 8), Math.floor(y / 6), 11);
  switch (c) {
    case 0: return mix([28, 66, 34], [22, 82, 38], green * 0.5);
    case 1: return field < 0.5 ? mix([176, 146, 98], [104, 150, 66], green) : mix([196, 170, 118], [138, 168, 78], green);
    case 2: return mix([186, 172, 118], [126, 166, 84], green);
    case 3: return [46, 88, 124];
    case 4: return ((x >> 1) + (y >> 1)) % 3 === 0 ? [118, 112, 108] : [168, 154, 146];
    default: return mix([180, 164, 142], [160, 150, 130], tex);
  }
}

/** Paint a layer into an ImageData of size W × H. */
export function paintLayer(
  img: ImageData,
  layer: 'reference' | 'mosaic' | 'map',
  land: Landscape,
  map: Uint8Array,
  mosaic: Mosaic,
  season: Season,
  cloudMask: boolean,
) {
  const D = img.data;
  const green = SEASONS[season].greenness;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let rgb: RGB;
      if (layer === 'map') {
        rgb = CLASS_RGB[map[i]];
      } else if (layer === 'reference') {
        // High-resolution view: sharp detail, middle of the season.
        const t = land.tex[i];
        rgb = natural(land.truth[i], x, y, t, 0.55);
        const k = 0.82 + 0.36 * t;
        rgb = [rgb[0] * k, rgb[1] * k, rgb[2] * k];
      } else {
        // Medium-resolution mosaic: softer detail, seasonal colour, clouds or gaps.
        const t = fbm(x / 3, y / 3, 8, 2);
        rgb = natural(land.truth[i], x, y, t, green);
        const k = 0.9 + 0.2 * t;
        rgb = [rgb[0] * k, rgb[1] * k, rgb[2] * k];
        if (mosaic.problem[i]) {
          if (cloudMask) {
            const v = (((x >> 2) + (y >> 2)) & 1) ? 46 : 58;
            rgb = [v, v, v + 4];
          } else {
            rgb = mix(rgb, [236, 238, 240], 0.85);
          }
        }
      }
      const j = i * 4;
      D[j] = rgb[0]; D[j + 1] = rgb[1]; D[j + 2] = rgb[2]; D[j + 3] = 255;
    }
  }
}
