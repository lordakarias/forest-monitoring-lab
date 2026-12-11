import { CLASSES } from '../lib/classes';
import { useLab } from '../state/LabContext';
import { fmt, pct, Say } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  return (
    <div className="controls">
      <h3>How to read it</h3>
      <ul className="read">
        <li><b>Rows</b> = what the <b>map</b> says (the strata).</li>
        <li><b>Columns</b> = what the <b>interpreter</b> says.</li>
        <li><b>Diagonal</b> (green) = both agree.</li>
        <li>Off the diagonal <b>along a row</b> = <b>commission</b>: the map put the point in that class wrongly.</li>
        <li>Off the diagonal <b>down a column</b> = <b>omission</b>: the map missed that class.</li>
      </ul>
      <p className="muted small">Click any number to see those points on the map.</p>
    </div>
  );
}

function Results() {
  const { d, highlight, setHighlight, flag } = useLab();
  const M = d.matrix;
  const colTot = CLASSES.map((_, j) => M.reduce((a, r) => a + r[j], 0));
  const total = colTot.reduce((a, b) => a + b, 0);
  const pick = (i: number, j: number) => {
    const same = highlight && highlight[0] === i && highlight[1] === j;
    setHighlight(same ? null : [i, j]);
    if (i !== j) flag('offDiag');
  };
  const hi = highlight;
  return (
    <div className="results">
      <h2>Error matrix (point counts)</h2>
      <div className="tablewrap">
        <table className="matrix">
          <thead>
            <tr><th>Map ↓ · Interpreter →</th>{CLASSES.map(c => <th key={c.id} title={c.name}>{c.short}</th>)}<th>Total</th><th>User's acc.</th></tr>
          </thead>
          <tbody>
            {M.map((row, i) => (
              <tr key={i}>
                <th scope="row">{CLASSES[i].name}</th>
                {row.map((v, j) => (
                  <td key={j} className={(i === j ? 'diag ' : v ? 'off ' : '') + (hi && hi[0] === i && hi[1] === j ? 'sel' : '')}>
                    {v ? <button type="button" onClick={() => pick(i, j)} aria-label={`${v} points: map ${CLASSES[i].name}, interpreter ${CLASSES[j].name}`}>{v}</button> : <span className="zero">0</span>}
                  </td>
                ))}
                <td className="tot">{fmt(d.est.nRow[i])}</td>
                <td className="acc">{pct(d.est.UA[i])}</td>
              </tr>
            ))}
            <tr className="total"><th scope="row">Total</th>{colTot.map((v, j) => <td key={j}>{fmt(v)}</td>)}<td>{fmt(total)}</td><td /></tr>
            <tr className="total"><th scope="row">Producer's acc.*</th>{d.est.PA.map((v, j) => <td key={j}>{pct(v)}</td>)}<td /><td className="acc">OA {pct(d.est.OA)}</td></tr>
          </tbody>
        </table>
      </div>
      {hi ? (
        hi[0] === hi[1]
          ? <Say><b>{M[hi[0]][hi[1]]} points</b> where map and interpreter both say <b>{CLASSES[hi[0]].name}</b>. These are correct.</Say>
          : <Say>
              <b>{M[hi[0]][hi[1]]} points</b>: the map says <b>{CLASSES[hi[0]].name}</b>, the interpreter says <b>{CLASSES[hi[1]].name}</b>.
              For {CLASSES[hi[0]].name} this is <b>commission</b> (the map added it wrongly). For {CLASSES[hi[1]].name} it is <b>omission</b> (the map missed it).
            </Say>
      ) : (
        <Say>Click a number. <b>User's accuracy</b> = diagonal ÷ row total: when the map says this class, how often is it right? <b>Producer's accuracy</b>: of all the real area of this class, how much did the map find?</Say>
      )}
      <p className="muted small">* Producer's and overall accuracy are weighted by the map areas (Olofsson et al. 2014), because the strata were sampled at different rates. Computing them from the raw counts would be biased.</p>
    </div>
  );
}

export const errorMatrixStep: StepDef = {
  id: 'matrix',
  n: 6,
  title: 'Error matrix',
  short: 'Map vs. interpreter',
  output: 'Error matrix',
  guide: {
    tagline: 'Every point has two labels: the map\'s and the interpreter\'s',
    plain: [
      'Put each point in a table: its row is the <b>map\'s</b> class, its column the <b>interpreter\'s</b> class. The numbers are just point counts.',
      'The map\'s class comes from the sample CSV (it was saved when the points were drawn). The interpreter\'s class comes from the CEO export. Join the two by plot ID.',
      '<b>Commission</b> error: the map says forest, the interpreter says not. <b>Omission</b> error: the interpreter says forest, the map missed it. User\'s accuracy = 1 − commission. Producer\'s accuracy = 1 − omission.',
    ],
    tools: [
      { name: 'SEPAL · Stratified Area Estimator – Analysis', detail: 'Inputs: the CEO results CSV and the area CSV. Choose the reference column (the CEO answer), the map class column, the area column and the class names column. Output: the confusion matrix with map classes down the side and reference classes across the top.' },
    ],
    watch: '"User" doesn\'t mean the interpreter. User\'s accuracy is the view of someone using the map: when it says forest, is it forest?',
    links: [LINKS.olofsson, LINKS.area2],
  },
  tasks: [
    { label: 'Click an off-diagonal number and find those points on the map', done: l => !!l.flags.offDiag },
    { label: 'Make the map worse in step 2 (10 points per class) and come back', done: l => !!l.flags.fewTrain && !!l.visited.matrix },
  ],
  quiz: [
    {
      q: 'Map says Grassland, interpreter says Forest. For forest this is…',
      options: ['Commission', 'Omission', 'Correct'],
      answer: 1,
      why: 'Real forest that the map missed is an omission error for forest (and a commission error for grassland).',
    },
    {
      q: 'User\'s accuracy of forest is…',
      options: ['Forest points the map got right ÷ all points the map calls forest', 'Points the interpreter labelled ÷ all points', 'The training accuracy'],
      answer: 0,
      why: 'Diagonal ÷ row total: of everything the map calls forest, the share that really is forest.',
    },
  ],
  Controls,
  Results,
};
