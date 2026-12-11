import { CLASSES } from '../lib/classes';
import { TOTAL_HA } from '../lib/landscape';
import { useLab } from '../state/LabContext';
import { fmt, Say, Swatch } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { reset } = useLab();
  return (
    <div className="controls">
      <h3>Start here</h3>
      <p className="muted">Work through the steps on the left, in order. Each step changes the ones after it, as in real work.</p>
      <button className="btn" type="button" onClick={reset}>Reset all settings</button>
    </div>
  );
}

function Results() {
  const { d, go } = useLab();
  const forest = d.truthCells[0];
  return (
    <div className="results">
      <h2>From a satellite image to an area you can report</h2>
      <p>
        Your goal: how many hectares of each land use are in this {fmt(TOTAL_HA)} ha area, and how sure can you be?
        Counting the pixels of a map is not enough, because every map has mistakes. Sample-based area estimation
        fixes the map's mistakes with a sample of points that people check by eye.
      </p>
      <ol className="chain">
        {[
          ['mosaic', 'Mosaic', 'A cloud-free image'],
          ['classify', 'Classification', 'A land cover map'],
          ['mapArea', 'Map area', 'Pixel counts per class'],
          ['design', 'Sample design', 'Random points per class'],
          ['interpret', 'Interpretation', 'A label for each point'],
          ['matrix', 'Error matrix', 'Map vs. interpreter'],
          ['area', 'Area ± CI', 'The number you report'],
        ].map(([id, t, s], k) => (
          <li key={id}>
            <button type="button" onClick={() => go(id as Parameters<typeof go>[0])}>
              <i>{k + 1}</i><b>{t}</b><span>{s}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="legend-inline">
        {CLASSES.map(c => <span key={c.id}><Swatch color={c.color} />{c.name}</span>)}
      </div>
      <Say>
        This is a simulated landscape, so the lab knows the true answer (for example, <b>{fmt(forest)} ha of forest</b>).
        You never know it in real life. Here it lets you check how close each method gets.
      </Say>
    </div>
  );
}

export const overview: StepDef = {
  id: 'overview',
  n: 0,
  title: 'Overview',
  short: 'The whole workflow',
  output: 'A plan',
  guide: {
    tagline: 'Count with samples, not with pixels',
    plain: [
      'A land cover map is made by a computer. It is useful, but it always has mistakes. If you add up its pixels, the mistakes go into your area numbers.',
      'In <b>sample-based area estimation</b>, the map only decides <b>where to put sample points</b>. People look at each point on very detailed images and record what is really there. The areas come from those labels, weighted by the map.',
      'This lab follows the workflow used in SEPAL trainings: mosaic → classification → map area → sample design → interpretation in Collect Earth Online → error matrix → bias-corrected area with a confidence interval.',
    ],
    tools: [
      { name: 'SEPAL', detail: 'Mosaics, classification, sample design and analysis.' },
      { name: 'Google Earth Engine', detail: 'Can also draw the stratified sample (stratifiedSample).' },
      { name: 'Collect Earth Online (CEO)', detail: 'Where people label each sample point.' },
    ],
    watch: 'Do not report the pixel count of a map as your area. It has no confidence interval and it carries all the map\'s errors.',
    links: [LINKS.sepalWorkflows, LINKS.olofsson, LINKS.faoPaper],
  },
  tasks: [
    { label: 'Open the Mosaic step', done: l => !!l.visited.mosaic },
    { label: 'Visit all seven steps', done: l => (['mosaic', 'classify', 'mapArea', 'design', 'interpret', 'matrix', 'area'] as const).every(s => l.visited[s]) },
  ],
  quiz: [
    {
      q: 'In sample-based area estimation, what is the map used for?',
      options: ['It gives the final area', 'It decides where to put sample points (the strata)', 'It is not used at all'],
      answer: 1,
      why: 'The map makes the strata. The area estimate comes from the labelled sample points.',
    },
  ],
  Controls,
  Results,
};
