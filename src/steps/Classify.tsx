import { CLASSES } from '../lib/classes';
import { ALGORITHMS, type Algorithm } from '../lib/classify';
import { useLab } from '../state/LabContext';
import { fmt, pct, Say, Segmented, Slider, Tile } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { s, set, flag } = useLab();
  return (
    <div className="controls">
      <h3>Classification settings</h3>
      <Slider
        id="train"
        label="Training points per class"
        value={s.trainPerClass}
        min={5}
        max={150}
        step={5}
        onChange={v => { set({ trainPerClass: v }); if (v <= 10) flag('fewTrain'); if (v >= 100) flag('manyTrain'); }}
      />
      <Segmented<Algorithm>
        label="Classifier"
        value={s.algorithm}
        options={(Object.keys(ALGORITHMS) as Algorithm[]).map(k => ({ value: k, label: ALGORITHMS[k].label }))}
        onChange={v => { set({ algorithm: v }); if (v !== 'rf') flag('otherAlg'); }}
      />
      <p className="muted small">{ALGORITHMS[s.algorithm].note}</p>
    </div>
  );
}

function Results() {
  const { d, s } = useLab();
  const err = d.cls.trueError;
  return (
    <div className="results">
      <h2>Your land cover map</h2>
      <div className="tiles">
        <Tile label="Training points" value={fmt(d.cls.train.length)} sub={`${s.trainPerClass} per class × ${CLASSES.length} classes`} />
        <Tile label="Classifier" value={ALGORITHMS[s.algorithm].label} />
        <Tile label="Pixels mapped wrong" value={pct(err, 1)} sub="known only in this simulator" tone={err > 0.15 ? 'warn' : err < 0.08 ? 'good' : undefined} />
      </div>
      <Say>
        The dots on the map are your <b>training points</b>. They taught the classifier what each class looks like.
        {err > 0.15 ? ' With this few points (or a weak classifier) the map makes many mistakes, mostly along class borders and between similar classes such as cropland and grassland.' : ' The map looks good, but it still has mistakes along borders. Switch the layer to the high-res view to compare.'}
      </Say>
      <p className="muted small">In real work you don't know how many pixels are wrong. Steps 4–7 measure it with an independent sample.</p>
    </div>
  );
}

export const classifyStep: StepDef = {
  id: 'classify',
  n: 2,
  title: 'Classification',
  short: 'Mosaic → land cover map',
  output: 'Land cover map',
  guide: {
    tagline: 'Teach the computer what each class looks like',
    plain: [
      'You give the classifier <b>training points</b>: places where you know the land use. It learns the colours and band values of each class, then labels every pixel of the mosaic.',
      'More and better training points usually give a better map. But the map is never perfect: the hardest places are borders between classes and classes that look alike.',
      '<b>Training points have one job: teaching.</b> They are never used to check the map. The check needs new, random points (step 4).',
    ],
    tools: [
      { name: 'SEPAL · Classification recipe', detail: 'IMG (input mosaic), LEG (legend: your classes), TRN (training points or a CSV), CLS (Random Forest, CART …; class or probability output).' },
      { name: 'Retrieve', detail: 'Export the map as a GeoTIFF or Earth Engine asset for the next steps.' },
    ],
    watch: 'Never measure accuracy with your training points. The classifier has already seen them, so it looks much better on them than it really is.',
    links: [LINKS.sepalWorkflows, LINKS.sepalCeoManual],
    video: { ep: 4, title: 'Classification: training data, classifiers and probability', min: 10 },
  },
  tasks: [
    { label: 'Use only 10 training points per class and look at the map', done: l => !!l.flags.fewTrain },
    { label: 'Use 100 or more per class', done: l => !!l.flags.manyTrain },
    { label: 'Try another classifier', done: l => !!l.flags.otherAlg },
  ],
  quiz: [
    {
      q: 'Can you check the map\'s accuracy with your training points?',
      options: ['Yes, they are the best reference', 'No, the classifier learned from them, so they make the map look too good', 'Only for forest'],
      answer: 1,
      why: 'Accuracy must come from new points, chosen at random, that the classifier never saw.',
    },
    {
      q: 'Where does a classifier usually make the most mistakes?',
      options: ['In the middle of large forests', 'Along borders and between classes that look alike', 'On water'],
      answer: 1,
      why: 'Mixed pixels at borders and similar classes (cropland and grassland) are the hardest.',
    },
  ],
  Controls,
  Results,
};
