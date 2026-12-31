import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ClassId } from '../lib/classes';
import { K } from '../lib/classes';
import { classify, type Algorithm, type Classification } from '../lib/classify';
import { errorMatrix, stratifiedEstimate, type AreaEstimate } from '../lib/estimate';
import { referenceLabel } from '../lib/interpret';
import { countClasses, makeLandscape, TOTAL_HA, type Landscape } from '../lib/landscape';
import { makeMosaic, type Mosaic, type Season } from '../lib/mosaic';
import { allocate, drawStratified, olofssonSampleSize, type AllocScheme, type SamplePoint } from '../lib/sampling';

/** Everything the learner can change. Each step's controls edit part of this object. */
export interface Settings {
  season: Season;
  cloudMask: boolean;
  trainPerClass: number;
  algorithm: Algorithm;
  uHigh: number;
  uLow: number;
  /** For each class: is its expected user's accuracy "high" or "low" confidence? */
  uGroup: ('high' | 'low')[];
  targetSE: number;
  minN: number;
  alloc: AllocScheme;
  interpError: number;
  confidence: 90 | 95;
  /** The class whose calculation is shown step by step in the last step. */
  focusClass: ClassId;
  seed: number;
}

export const DEFAULTS: Settings = {
  season: 'dry',
  cloudMask: true,
  trainPerClass: 30,
  algorithm: 'rf',
  uHigh: 0.9,
  uLow: 0.7,
  uGroup: ['high', 'low', 'low', 'high', 'low', 'low'],
  targetSE: 0.01,
  minN: 50,
  alloc: 'propMin',
  interpError: 0.05,
  confidence: 95,
  focusClass: 0,
  seed: 7,
};

//export type StepId = 'overview' | 'mosaic' | 'classify' | 'mapArea' | 'design' | 'interpret' | 'matrix' | 'area';
export type StepId = 'overview' | 'mosaic' | 'classify' | 'mapArea' | 'design' | 'interpret' | 'matrix' | 'area' | 'esbaeIntro' | 'esbaePre';
export type LayerId = 'reference' | 'mosaic' | 'map';

/** Results computed from the settings. Each one is recomputed only when its inputs change. */
export interface Derived {
  land: Landscape;
  mosaic: Mosaic;
  cls: Classification;
  mapCells: number[];
  truthCells: number[];
  W: number[];
  U: number[];
  nPlanned: number;
  nh: number[];
  samples: SamplePoint[];
  refs: ClassId[];
  matrix: number[][];
  est: AreaEstimate;
}

export interface Lab {
  s: Settings;
  set: (patch: Partial<Settings>) => void;
  reset: () => void;
  d: Derived;
  step: StepId;
  go: (step: StepId) => void;
  visited: Partial<Record<StepId, boolean>>;
  layer: LayerId;
  setLayer: (l: LayerId) => void;
  manual: Record<number, ClassId>;
  /** Store a label the learner chose for the sample at this map cell (null removes it). */
  setManualLabel: (cell: number, c: ClassId | null) => void;
  selected: number | null;
  setSelected: (id: number | null) => void;
  highlight: [number, number] | null;
  setHighlight: (cell: [number, number] | null) => void;
  flags: Record<string, boolean>;
  flag: (name: string) => void;
}

const LabCtx = createContext<Lab | null>(null);

/** Read a saved value from this browser. Returns the fallback if storage is blocked or empty. */
function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem('area-lab.' + key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem('area-lab.' + key, JSON.stringify(value)); } catch { /* storage may be blocked */ }
}

const DEFAULT_LAYER: Record<StepId, LayerId> = {
  overview: 'reference', mosaic: 'mosaic', classify: 'map', mapArea: 'map',
  design: 'map', interpret: 'reference', matrix: 'map', area: 'map',  
  esbaeIntro: 'reference', esbaePre:'map'
};

export function LabProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Settings>(() => ({ ...DEFAULTS, ...load<Partial<Settings>>('settings', {}) }));
  const [step, setStep] = useState<StepId>(() => {
    const h = location.hash.slice(1) as StepId;
    return h && h in DEFAULT_LAYER ? h : 'overview';
  });
  const [visited, setVisited] = useState<Partial<Record<StepId, boolean>>>(() => load('visited', {}));
  const [layer, setLayer] = useState<LayerId>(DEFAULT_LAYER[step]);
  const [manual, setManual] = useState<Record<number, ClassId>>(() => load('manual', {}));
  const [selected, setSelected] = useState<number | null>(null);
  const [highlight, setHighlight] = useState<[number, number] | null>(null);
  const [flags, setFlags] = useState<Record<string, boolean>>(() => load('flags', {}));

  useEffect(() => save('settings', s), [s]);
  useEffect(() => save('visited', visited), [visited]);
  useEffect(() => save('manual', manual), [manual]);
  useEffect(() => save('flags', flags), [flags]);

  // Follow the address bar: #design, #matrix ... (back and forward buttons work too).
  useEffect(() => {
    const onHash = () => {
      const h = location.hash.slice(1) as StepId;
      if (h && h in DEFAULT_LAYER) { setStep(h); setLayer(DEFAULT_LAYER[h]); }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { setVisited(v => (v[step] ? v : { ...v, [step]: true })); }, [step]);

  // ---- the chain of results, one useMemo per step ----
  const land = useMemo(() => makeLandscape(s.seed), [s.seed]);
  const truthCells = useMemo(() => countClasses(land.truth, K), [land]);
  const mosaic = useMemo(() => makeMosaic(land, { season: s.season, cloudMask: s.cloudMask }), [land, s.season, s.cloudMask]);
  const cls = useMemo(
    () => classify(land, mosaic, { trainPerClass: s.trainPerClass, algorithm: s.algorithm, seed: s.seed }),
    [land, mosaic, s.trainPerClass, s.algorithm, s.seed],
  );
  const mapCells = useMemo(() => countClasses(cls.map, K), [cls]);
  const W = useMemo(() => mapCells.map(c => c / TOTAL_HA), [mapCells]);
  const U = useMemo(() => s.uGroup.map(g => (g === 'high' ? s.uHigh : s.uLow)), [s.uGroup, s.uHigh, s.uLow]);
  const nPlanned = useMemo(() => olofssonSampleSize(W, U, s.targetSE), [W, U, s.targetSE]);
  const nh = useMemo(() => allocate(nPlanned, W, mapCells, s.alloc, s.minN), [nPlanned, W, mapCells, s.alloc, s.minN]);
  const samples = useMemo(() => drawStratified(cls.map, nh, s.seed + 1000), [cls, nh, s.seed]);
  const refs = useMemo(
    () => samples.map(p => referenceLabel(p, land.truth, s.interpError, s.seed, manual)),
    [samples, land, s.interpError, s.seed, manual],
  );
  const matrix = useMemo(() => errorMatrix(samples.map(p => p.mapClass), refs, K), [samples, refs]);
  const est = useMemo(
    () => stratifiedEstimate(matrix, mapCells, TOTAL_HA, s.confidence === 95 ? 1.96 : 1.645),
    [matrix, mapCells, s.confidence],
  );

  const d: Derived = { land, mosaic, cls, mapCells, truthCells, W, U, nPlanned, nh, samples, refs, matrix, est };

  const lab: Lab = {
    s,
    set: patch => setS(prev => ({ ...prev, ...patch })),
    reset: () => { setS(DEFAULTS); setManual({}); setFlags({}); },
    d,
    step,
    go: next => {
      setStep(next);
      setLayer(DEFAULT_LAYER[next]);
      setHighlight(null);
      try { history.replaceState(null, '', '#' + next); } catch { /* sandboxed frames may refuse */ }
    },
    visited,
    layer,
    setLayer,
    manual,
    setManualLabel: (cell, c) => setManual(m => {
      const next = { ...m };
      if (c === null) delete next[cell]; else next[cell] = c;
      return next;
    }),
    selected,
    setSelected,
    highlight,
    setHighlight,
    flags,
    flag: name => setFlags(f => (f[name] ? f : { ...f, [name]: true })),
  };
  return <LabCtx.Provider value={lab}>{children}</LabCtx.Provider>;
}

/** Use the lab's shared state inside any component. */
export function useLab(): Lab {
  const lab = useContext(LabCtx);
  if (!lab) throw new Error('useLab must be used inside <LabProvider>');
  return lab;
}
