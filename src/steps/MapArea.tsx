import { CLASSES } from '../lib/classes';
import { CELL_HA, TOTAL_HA } from '../lib/landscape';
import { useLab } from '../state/LabContext';
import { fmt, Say, Swatch } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  return (
    <div className="controls">
      <h3>Pixel counting</h3>
      <p className="muted">Nothing to set here. Each class's area is its number of pixels × the area of one pixel.</p>
      <div className="formula">area = pixels × {CELL_HA} ha</div>
      <p className="muted small">In this lab one pixel is 1 ha. A Landsat pixel is 30 × 30 m = 0.09 ha.</p>
    </div>
  );
}

function Results() {
  const { d } = useLab();
  return (
    <div className="results">
      <h2>Map area of each class</h2>
      <div className="tablewrap">
        <table>
          <thead><tr><th>Class</th><th>Pixels</th><th>Map area (ha)</th><th>Weight W</th></tr></thead>
          <tbody>
            {CLASSES.map(c => (
              <tr key={c.id}>
                <td><Swatch color={c.color} />{c.name}</td>
                <td>{fmt(d.mapCells[c.id])}</td>
                <td>{fmt(d.mapCells[c.id] * CELL_HA)}</td>
                <td>{d.W[c.id].toFixed(3)}</td>
              </tr>
            ))}
            <tr className="total"><td>Total</td><td>{fmt(TOTAL_HA / CELL_HA)}</td><td>{fmt(TOTAL_HA)}</td><td>1.000</td></tr>
          </tbody>
        </table>
      </div>
      <Say>
        These areas are <b>biased</b>: they contain every mistake of the map. Keep them anyway. Each class's share of
        the map, its <b>weight W</b>, is needed twice later: to plan the sample (step 4) and to correct the areas (step 7).
      </Say>
    </div>
  );
}

export const mapArea: StepDef = {
  id: 'mapArea',
  n: 3,
  title: 'Map area',
  short: 'Count the pixels per class',
  output: 'Strata areas (CSV)',
  guide: {
    tagline: 'The map\'s own answer, and why it is not enough',
    plain: [
      'Count the pixels of each class and multiply by the pixel area. This gives the <b>mapped area</b>.',
      'It is biased: if the map calls some forest "grassland", the forest area is too small and the grassland area too big. Errors in different directions don\'t cancel out.',
      'But you still need these numbers. Each class becomes a <b>stratum</b>, and its share of the map is its <b>weight</b> in the estimate.',
    ],
    tools: [
      { name: 'SEPAL · Stratified Area Estimator – Design', detail: 'Map input → "Area calculation and legend generation". Then name each class code in the legend. Download the area CSV.' },
      { name: 'QGIS or Earth Engine', detail: 'A pixel-count tool or ee.Image.pixelArea() with reduceRegion gives the same table.' },
    ],
    watch: 'Use the same map file for the area table and for the sample. If the class codes or names differ, the analysis tool can\'t match them.',
    links: [LINKS.sepalCeoManual, LINKS.area2],
  },
  tasks: [
    { label: 'Find the largest class on the map', done: l => !!l.visited.mapArea },
    { label: 'Go back to step 2, use 10 points per class, and see the areas change', done: l => !!l.flags.fewTrain && !!l.visited.mapArea },
  ],
  quiz: [
    {
      q: 'The map misses some forest and calls it grassland. Mapped forest area is then…',
      options: ['Too small', 'Too big', 'Correct'],
      answer: 0,
      why: 'Missed forest (omission) is counted as grassland, so mapped forest is too small.',
    },
    {
      q: 'Why keep the biased map areas?',
      options: ['They are the final answer', 'They give the weights of the strata', 'They are not needed'],
      answer: 1,
      why: 'Each stratum\'s area share (W) is used to plan the sample and to correct the areas.',
    },
  ],
  Controls,
  Results,
};
