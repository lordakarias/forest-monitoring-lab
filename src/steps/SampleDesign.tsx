import { CLASSES } from '../lib/classes';
import { ALLOC_LABELS, type AllocScheme } from '../lib/sampling';
import { useLab } from '../state/LabContext';
import { fmt, Say, Segmented, Slider, Swatch, Tile } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { s, set, flag } = useLab();
  return (
    <div className="controls">
      <h3>Sample design</h3>
      <Slider id="uh" label="High-confidence user's accuracy" value={s.uHigh} min={0.6} max={0.99} step={0.01} onChange={v => set({ uHigh: v })} show={v => v.toFixed(2)} />
      <Slider id="ul" label="Low-confidence user's accuracy" value={s.uLow} min={0.5} max={0.95} step={0.01} onChange={v => set({ uLow: v })} show={v => v.toFixed(2)} />
      <div className="field">
        <span className="field-label">Which classes do you trust more?</span>
        <div className="chips">
          {CLASSES.map(c => (
            <button
              key={c.id}
              type="button"
              className="chip"
              aria-pressed={s.uGroup[c.id] === 'high'}
              onClick={() => { const g = s.uGroup.slice(); g[c.id] = g[c.id] === 'high' ? 'low' : 'high'; set({ uGroup: g }); }}
              title="Click to switch between high and low confidence"
            >
              <Swatch color={c.color} />{c.short} · {s.uGroup[c.id] === 'high' ? 'high' : 'low'}
            </button>
          ))}
        </div>
      </div>
      <Slider
        id="se"
        label="Target standard error of overall accuracy"
        value={s.targetSE}
        min={0.005}
        max={0.03}
        step={0.0025}
        onChange={v => { set({ targetSE: v }); if (v <= 0.005) flag('seLow'); }}
        show={v => v.toFixed(4)}
        hint="Smaller = more precise = more points. SEPAL's default is 0.01."
      />
      <Segmented<AllocScheme>
        label="Allocation"
        value={s.alloc}
        options={(Object.keys(ALLOC_LABELS) as AllocScheme[]).map(k => ({ value: k, label: ALLOC_LABELS[k] }))}
        onChange={v => { set({ alloc: v }); flag('alloc_' + v); }}
      />
      {s.alloc === 'propMin' && (
        <Slider id="min" label="Minimum points per class" value={s.minN} min={10} max={150} step={10} onChange={v => set({ minN: v })} hint="SEPAL's default is 100. Many trainings use 50." />
      )}
    </div>
  );
}

function Results() {
  const { d, s } = useLab();
  const S = d.U.map(u => Math.sqrt(u * (1 - u)));
  const sumWS = d.W.reduce((a, w, i) => a + w * S[i], 0);
  const total = d.nh.reduce((a, b) => a + b, 0);
  const smallest = Math.min(...d.nh);
  return (
    <div className="results">
      <h2>How many points, and where</h2>
      <div className="formula">
        n = ( Σ W·S ÷ SE )² = ( {sumWS.toFixed(4)} ÷ {s.targetSE} )² = <b>{fmt(d.nPlanned)}</b>
      </div>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Stratum (map class)</th><th>W</th><th>Expected UA</th><th>S = √(U(1−U))</th><th>W·S</th><th>Points</th></tr></thead>
          <tbody>
            {CLASSES.map(c => (
              <tr key={c.id}>
                <td><Swatch color={c.color} />{c.name}</td>
                <td>{d.W[c.id].toFixed(3)}</td>
                <td>{d.U[c.id].toFixed(2)}</td>
                <td>{S[c.id].toFixed(3)}</td>
                <td>{(d.W[c.id] * S[c.id]).toFixed(4)}</td>
                <td><b>{fmt(d.nh[c.id])}</b></td>
              </tr>
            ))}
            <tr className="total"><td>Total</td><td>1.000</td><td /><td /><td>{sumWS.toFixed(4)}</td><td><b>{fmt(total)}</b></td></tr>
          </tbody>
        </table>
      </div>
      <div className="tiles">
        <Tile label="Planned by the formula" value={fmt(d.nPlanned)} />
        <Tile label="After allocation" value={fmt(total)} sub={s.alloc === 'propMin' ? 'minimums add points' : undefined} />
        <Tile label="Smallest stratum" value={fmt(smallest) + ' points'} tone={smallest < 30 ? 'warn' : 'good'} />
      </div>
      <Say>
        {smallest < 30
          ? <><b>A class has only {smallest} points.</b> Its user's accuracy and area will be very uncertain. Use "Proportional, with a minimum".</>
          : <>The points are drawn <b>at random inside each map class</b>. Export them as a CSV with columns such as PLOTID, LON, LAT and <b>map_class</b>. Keep the map class column: you need it for the error matrix.</>}
      </Say>
    </div>
  );
}

export const sampleDesign: StepDef = {
  id: 'design',
  n: 4,
  title: 'Sample design',
  short: 'Random points in each class',
  output: 'Sample points (CSV)',
  guide: {
    tagline: 'Stratified random sampling: the map classes are the strata',
    plain: [
      'You will check the map at random points. <b>Stratified</b> means the points are drawn separately inside each map class, so even small classes get enough of them.',
      'How many points? The formula of Olofsson et al. (2014) uses each class\'s weight W and how accurate you expect it to be (expected user\'s accuracy U). Classes you trust less, and a smaller target standard error, need more points.',
      'How to split them? Proportional to area gives small classes too few points. SEPAL\'s design tool sets a <b>minimum per class</b>, then shares the rest by area.',
    ],
    tools: [
      { name: 'SEPAL · Stratified Area Estimator – Design', detail: 'Strata selection: two sliders for expected user\'s accuracy (high 0.9, low 0.7) and you put each class in a group. Sampling size: standard error of overall accuracy (default 0.01) and a minimum per stratum (default 100). Then "Generate sampling points".' },
      { name: 'Google Earth Engine', detail: 'ee.Image.stratifiedSample with classBand, classValues and classPoints (points per class), geometries: true. Export as CSV.' },
    ],
    watch: 'Keep the map class of each point in the CSV (e.g. map_class). Without it you can\'t build the error matrix.',
    links: [LINKS.olofsson, LINKS.area2, LINKS.sepalCeoManual],
    video: { ep: 7, title: 'Sample-based area estimation and the error matrix', min: 10 },
  },
  tasks: [
    { label: 'Set the target standard error to 0.005 and see n grow about 4×', done: l => !!l.flags.seLow },
    { label: 'Try "Proportional to area" and find the class with too few points', done: l => !!l.flags.alloc_prop },
    { label: 'Go back to "Proportional, with a minimum"', done: l => !!l.flags.alloc_prop && l.s.alloc === 'propMin' },
  ],
  quiz: [
    {
      q: 'Halving the target standard error multiplies the sample size by about…',
      options: ['2', '4', '10'],
      answer: 1,
      why: 'n grows with 1 ÷ SE². Half the SE means four times the points.',
    },
    {
      q: 'Why set a minimum number of points per class?',
      options: ['To make the CSV bigger', 'So small classes get enough points to estimate their accuracy', 'Because SEPAL requires 100'],
      answer: 1,
      why: 'With proportional allocation a class covering 2% of the map gets only 2% of the points.',
    },
  ],
  Controls,
  Results,
};
