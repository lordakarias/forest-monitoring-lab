import { useEffect, useRef, useState } from 'react';
import { CLASSES, type ClassId } from '../lib/classes';
import { H, W } from '../lib/landscape';
import { hash2 } from '../lib/rng';
import { useLab } from '../state/LabContext';
import { natural } from '../components/colors';
import { fmt, pct, Say, Slider, Swatch } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { s, set, flag, manual, setManualLabel } = useLab();
  const mine = Object.keys(manual).length;
  return (
    <div className="controls">
      <h3>Interpretation</h3>
      <p className="muted small">Click a point on the map, or use the plot card, to label points yourself. The other points are labelled by a simulated interpreter.</p>
      <Slider
        id="ierr"
        label="Simulated interpreter error rate"
        value={s.interpError}
        min={0}
        max={0.3}
        step={0.01}
        onChange={v => { set({ interpError: v }); if (v >= 0.15) flag('bigErr'); }}
        show={v => pct(v)}
        hint="How often the interpreter picks a similar-looking class by mistake."
      />
      <p className="small">You have labelled <b>{mine}</b> point{mine === 1 ? '' : 's'}.</p>
      {mine > 0 && <button type="button" className="btn" onClick={() => Object.keys(manual).forEach(k => setManualLabel(Number(k), null))}>Clear my labels</button>}
    </div>
  );
}

/** A zoomed, very detailed view around one sample point, like the imagery in Collect Earth Online. */
function PlotChip({ cell }: { cell: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { d } = useLab();
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const R = 12, SUB = 8, size = (2 * R + 1) * SUB;
    cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(size, size);
    const x0 = (cell % W) - R, y0 = Math.floor(cell / W) - R;
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const gx = Math.min(W - 1, Math.max(0, x0 + Math.floor(px / SUB)));
        const gy = Math.min(H - 1, Math.max(0, y0 + Math.floor(py / SUB)));
        const c = d.land.truth[gy * W + gx];
        const n = hash2(x0 * SUB + px, y0 * SUB + py, 3);
        let rgb = natural(c, gx, gy, n, 0.55);
        let k = 0.8 + 0.4 * n;
        if (c === 0) k *= 0.75 + 0.5 * hash2(Math.floor((x0 * SUB + px) / 3), Math.floor((y0 * SUB + py) / 3), 9); // tree crowns
        if (c === 1) k *= (px + py) % 6 < 2 ? 0.85 : 1.05; // crop rows
        rgb = [rgb[0] * k, rgb[1] * k, rgb[2] * k];
        const j = (py * size + px) * 4;
        img.data[j] = rgb[0]; img.data[j + 1] = rgb[1]; img.data[j + 2] = rgb[2]; img.data[j + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // The plot: the one cell at the centre.
    ctx.strokeStyle = '#ffd84f'; ctx.lineWidth = 2;
    ctx.strokeRect(R * SUB, R * SUB, SUB, SUB);
  }, [cell, d.land]);
  return <canvas ref={ref} className="chip-canvas" aria-label="Very high resolution view of the plot" />;
}

function Results() {
  const lab = useLab();
  const { d, selected, setSelected, manual, setManualLabel, flag } = lab;
  const [showMap, setShowMap] = useState(false);
  const idx = Math.max(0, d.samples.findIndex(p => p.id === selected));
  const p = d.samples[idx];
  const mine = manual[p.i];

  const nextUnlabelled = () => {
    for (let k = 1; k <= d.samples.length; k++) {
      const q = d.samples[(idx + k) % d.samples.length];
      if (manual[q.i] === undefined) { setSelected(q.id); return; }
    }
  };
  const choose = (c: ClassId) => {
    setManualLabel(p.i, c);
    if (c !== d.land.truth[p.i]) flag('madeMistake');
    nextUnlabelled();
  };

  const agree = d.samples.filter((q, k) => d.refs[k] === q.mapClass).length;
  return (
    <div className="results">
      <h2>Collect Earth Online, simulated</h2>
      <div className="ceo">
        <div className="ceo-img">
          <PlotChip cell={p.i} />
          <span className="ceo-cap">Plot {p.id} of {fmt(d.samples.length)} · 100 × 100 m</span>
        </div>
        <div className="ceo-form">
          <p className="q">What is the land use in the yellow square?</p>
          <div className="label-grid">
            {CLASSES.map(c => (
              <button key={c.id} type="button" aria-pressed={mine === c.id} onClick={() => choose(c.id)}>
                <Swatch color={c.color} />{c.name}
              </button>
            ))}
          </div>
          <div className="row-btns">
            <button type="button" className="btn" onClick={nextUnlabelled}>Skip to next unlabelled</button>
            <button type="button" className="btn ghost" onClick={() => { setShowMap(v => !v); flag('peeked'); }}>{showMap ? 'Hide' : 'Show'} the map's class</button>
          </div>
          {showMap && <p className="small">Map says: <b>{CLASSES[p.mapClass].name}</b>. In real work, interpreters should not see this: it pulls their answer toward the map.</p>}
          {mine !== undefined && <p className="small">Your label: <b>{CLASSES[mine].name}</b> · True class in the simulator: <b>{CLASSES[d.land.truth[p.i]].name}</b></p>}
        </div>
      </div>
      <Say>
        Of {fmt(d.samples.length)} points, the interpreters agree with the map at <b>{fmt(agree)}</b> ({pct(agree / d.samples.length)}).
        The others are the map's mistakes, or the interpreters' mistakes. The error matrix (next step) sorts them out.
      </Say>
    </div>
  );
}

export const interpret: StepDef = {
  id: 'interpret',
  n: 5,
  title: 'Interpretation',
  short: 'Label each point (CEO)',
  output: 'Labelled points (CEO CSV)',
  guide: {
    tagline: 'People check the map, one point at a time',
    plain: [
      'Each sample point is opened in <b>Collect Earth Online</b>. The interpreter looks at very high resolution images and records the land use at that spot: the <b>reference label</b>.',
      'Look at all the images available for the period, not just one date, and use the time series charts. A single image from the wrong season can fool you (FAO white paper, Section 1.2).',
      'The reference labels are treated as the truth. If they are wrong, the final area is wrong, and the confidence interval doesn\'t show it. That\'s why quality checks matter.',
    ],
    tools: [
      { name: 'Collect Earth Online', detail: 'Create a project from the CSV: square plots (e.g. 30 m) centred on the points, one sample per plot, and a question with your classes. Save after every plot. Export the results CSV: your original columns come back with a "pl_" prefix.' },
      { name: 'Quality checks', detail: 'A second interpreter labels a share of the points, an expert reviews disagreements, and the group discusses hard cases.' },
    ],
    watch: 'Don\'t show the map class to interpreters. It biases them toward agreeing with the map.',
    links: [LINKS.ceo, LINKS.sepalCeoManual, LINKS.faoPaper],
  },
  tasks: [
    { label: 'Label 10 points yourself', done: l => Object.keys(l.manual).length >= 10 },
    { label: 'Set the interpreter error to 15% or more', done: l => !!l.flags.bigErr },
    { label: 'Find a point where your label differs from the truth', done: l => !!l.flags.madeMistake },
  ],
  quiz: [
    {
      q: 'Should interpreters see the map class of the point?',
      options: ['Yes, it helps them', 'No, it pulls their answer toward the map', 'Only for forest'],
      answer: 1,
      why: 'Labels must be independent of the map, or the check is not a real check.',
    },
    {
      q: 'Interpreters make mistakes. Does the confidence interval include them?',
      options: ['Yes, automatically', 'No, the labels are treated as the truth', 'Only at 95%'],
      answer: 1,
      why: 'The estimator trusts the labels. Interpreter errors can bias the result without widening the interval.',
    },
  ],
  Controls,
  Results,
};
