import { CLASSES, type ClassId } from '../lib/classes';
import { CELL_HA, TOTAL_HA } from '../lib/landscape';
import { useLab } from '../state/LabContext';
import { fmt, pct, Say, Segmented, Swatch } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { s, set, flag } = useLab();
  return (
    <div className="controls">
      <h3>Report settings</h3>
      <Segmented<90 | 95>
        label="Confidence level"
        value={s.confidence}
        options={[{ value: 95, label: '95% (×1.96)' }, { value: 90, label: '90% (×1.645)' }]}
        onChange={v => { set({ confidence: v }); if (v === 90) flag('conf90'); }}
      />
      <p className="muted small">ART-TREES and many REDD+ reports use 90% confidence intervals.</p>
      <div className="field">
        <label htmlFor="focus" className="field-label">Show the calculation for</label>
        <select id="focus" value={s.focusClass} onChange={e => { set({ focusClass: Number(e.target.value) as ClassId }); flag('mathOther'); }}>
          {CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
    </div>
  );
}

/** One bar per method, with the confidence interval as a whisker. */
function Bars({ j }: { j: number }) {
  const { d } = useLab();
  const mapA = d.mapCells[j] * CELL_HA, adj = d.est.area[j], ci = d.est.ci[j], truth = d.truthCells[j] * CELL_HA;
  // Start the axis a little below the smallest value, so small differences are visible.
  const max = Math.max(mapA, adj + ci, truth) * 1.04 || 1;
  const min = Math.max(0, Math.min(mapA, adj - ci, truth) * 0.9);
  const X = (v: number) => `${((Math.max(min, v) - min) / (max - min)) * 100}%`;
  return (
    <div className="bars">
      <p className="muted small">The axis starts at {fmt(min)} ha so the differences are easy to see.</p>
      <div className="bar-row"><span>Map (pixel count)</span><div className="track"><div className="fill map" style={{ width: X(mapA) }} /></div><span className="num">{fmt(mapA)} ha</span></div>
      <div className="bar-row"><span>Adjusted ± CI</span><div className="track"><div className="fill adj" style={{ width: X(adj) }} /><div className="ci" style={{ left: X(adj - ci), width: `calc(${X(adj + ci)} - ${X(adj - ci)})` }} /></div><span className="num">{fmt(adj)} ± {fmt(ci)}</span></div>
      <div className="bar-row"><span>Truth (simulator only)</span><div className="track"><div className="fill truth" style={{ width: X(truth) }} /></div><span className="num">{fmt(truth)} ha</span></div>
    </div>
  );
}

function Results() {
  const { d, s } = useLab();
  const j = s.focusClass;
  const name = CLASSES[j].name;
  const M = d.matrix, e = d.est;
  const inside = Math.abs(e.area[j] - d.truthCells[j] * CELL_HA) <= e.ci[j];
  return (
    <div className="results">
      <h2>Bias-corrected area with {s.confidence}% confidence intervals</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Class</th><th>Map area (ha)</th><th>Adjusted area (ha)</th><th>± CI (ha)</th><th>CI as % of area</th><th>Truth*</th></tr></thead>
          <tbody>
            {CLASSES.map(c => {
              const rel = e.area[c.id] ? e.ci[c.id] / e.area[c.id] : NaN;
              return (
                <tr key={c.id} className={c.id === j ? 'focus' : ''}>
                  <td><Swatch color={c.color} />{c.name}</td>
                  <td>{fmt(d.mapCells[c.id] * CELL_HA)}</td>
                  <td><b>{fmt(e.area[c.id])}</b></td>
                  <td>± {fmt(e.ci[c.id])}</td>
                  <td className={rel > 0.25 ? 'warn' : ''}>{pct(rel)}</td>
                  <td className="muted">{fmt(d.truthCells[c.id] * CELL_HA)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3 className="sub">{name}</h3>
      <Bars j={j} />
      <Say>
        The map says <b>{fmt(d.mapCells[j] * CELL_HA)} ha</b> of {name.toLowerCase()}. Corrected with the sample: <b>{fmt(e.area[j])} ± {fmt(e.ci[j])} ha</b>.
        {inside ? ' The interval contains the true area.' : ' The interval misses the true area: check the interpreter error rate, or redraw with more points.'}
      </Say>

      <h3 className="sub">The calculation, step by step: {name}</h3>
      <p className="small">Take each map class (stratum) separately. Ask: what share of its points did the interpreters call {name.toLowerCase()}? Weight that share by the stratum's size, then add up.</p>
      <div className="tablewrap">
        <table className="math">
          <thead><tr><th>Stratum (map class)</th><th>W</th><th>Points</th><th>…called {CLASSES[j].short}</th><th>Share</th><th>W × share</th></tr></thead>
          <tbody>
            {CLASSES.map(c => {
              const n = e.nRow[c.id], k = M[c.id][j], q = n ? k / n : 0;
              return (
                <tr key={c.id} className={k ? '' : 'dim'}>
                  <td><Swatch color={c.color} />{c.name}</td>
                  <td>{e.W[c.id].toFixed(3)}</td>
                  <td>{n}</td>
                  <td>{k}</td>
                  <td>{pct(q, 1)}</td>
                  <td><b>{(e.W[c.id] * q).toFixed(4)}</b></td>
                </tr>
              );
            })}
            <tr className="total"><td colSpan={5}>Sum = estimated share of the whole area that is {name.toLowerCase()}</td><td><b>{e.share[j].toFixed(4)}</b></td></tr>
          </tbody>
        </table>
      </div>
      <div className="formula">
        area = {e.share[j].toFixed(4)} × {fmt(TOTAL_HA)} ha = <b>{fmt(e.area[j])} ha</b><br />
        SE = √ Σ W² · share(1 − share) ÷ (points − 1) = {fmt(e.seArea[j])} ha<br />
        CI = {s.confidence === 95 ? '1.96' : '1.645'} × SE = <b>± {fmt(e.ci[j])} ha</b>
      </div>
      <p className="muted small">* The truth is known only because the landscape is simulated. Formulas: Olofsson et al. (2014).</p>
    </div>
  );
}

export const areaEstimate: StepDef = {
  id: 'area',
  n: 7,
  title: 'Area ± CI',
  short: 'The number you report',
  output: 'Area ± confidence interval',
  guide: {
    tagline: 'Correct the map with the sample, and say how sure you are',
    plain: [
      'For each class, look inside every stratum: what share of its points did the interpreters give that class? Multiply each share by the stratum\'s weight W and add up. That is the <b>estimated share</b> of the area. Multiply by the total area to get hectares.',
      'This is the <b>bias-corrected</b> (adjusted) area. It moves the map\'s omissions and commissions to the right class.',
      'The <b>confidence interval</b> says how sure the estimate is. It shrinks with more points and with a better map. Report it with every area.',
    ],
    tools: [
      { name: 'SEPAL · Stratified Area Estimator – Analysis', detail: 'Gives area estimates with confidence intervals (for stratified random and simple random assumptions), plus user\'s and producer\'s accuracy.' },
      { name: 'Reporting', detail: 'For REDD+ activity data, report the area with its interval and the confidence level (90% for ART-TREES).' },
    ],
    watch: 'The interval covers sampling error only. Interpreter mistakes are not in it, so quality control of the labels is just as important as sample size.',
    links: [LINKS.olofsson, LINKS.faoPaper, LINKS.area2],
    video: { ep: 7, title: 'Sample-based area estimation and the error matrix', min: 10 },
  },
  tasks: [
    { label: 'Open the calculation for another class', done: l => !!l.flags.mathOther },
    { label: 'Switch to a 90% confidence interval', done: l => !!l.flags.conf90 },
    { label: 'Get the forest interval under ±5% of its area', done: l => l.d.est.area[0] > 0 && l.d.est.ci[0] / l.d.est.area[0] < 0.05 },
  ],
  quiz: [
    {
      q: 'The map says 60% forest. Its forest stratum is 93% really forest, and 40% of its non-forest stratum (40% of the map) is really forest. Corrected forest share?',
      options: ['60%', '0.60 × 0.93 + 0.40 × 0.40 = 72%', '93%'],
      answer: 1,
      why: 'Turn each share into a share of the whole map, then add: 56% + 16% = 72%.',
    },
    {
      q: 'What makes the confidence interval narrower?',
      options: ['More sample points and a more accurate map', 'Counting more pixels', 'A 95% level instead of 90%'],
      answer: 0,
      why: 'More points reduce sampling error, and a better map puts fewer surprises in the big strata.',
    },
  ],
  Controls,
  Results,
};
