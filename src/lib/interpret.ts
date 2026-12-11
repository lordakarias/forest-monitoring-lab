import { CONFUSED_WITH, type ClassId } from './classes';
import { hash2 } from './rng';
import type { SamplePoint } from './sampling';

/**
 * The reference label of a sample point: what an interpreter records in Collect Earth Online.
 * A label typed in by the learner (keyed by map cell) always wins. Otherwise the simulated interpreter reads the truth,
 * but with probability `errorRate` picks a similar-looking class by mistake.
 */
export function referenceLabel(
  p: SamplePoint,
  truth: Uint8Array,
  errorRate: number,
  seed: number,
  manual: Record<number, ClassId>,
): ClassId {
  if (manual[p.i] !== undefined) return manual[p.i];
  const t = truth[p.i] as ClassId;
  if (hash2(p.id, seed, 404) >= errorRate) return t;
  const options = CONFUSED_WITH[t];
  return options[Math.floor(hash2(p.id, seed, 405) * options.length)];
}
