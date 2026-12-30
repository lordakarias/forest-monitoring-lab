import { Say } from '../components/ui';
import type {StepDef} from '../steps/types';

export function Controls() {
    return (
        <div className="controls">
            <h3>eSBAE</h3>
            <p className="muted">Settings will appear here in laters lessons.</p>
        </div>
    )
}

export function Results() {
    return (
        <div className="results">
            <h2>eSBAE: ensemble sample-based area estimation</h2>
            <p>Six notebooks will appear here.</p>
            <Say>This topic is being built, one lesson at a time.</Say>

        </div>
    )
}

export const esbaeIntro: StepDef = {
  id: 'esbaeIntro',
  n: 0,
  title: 'eSBAE overview',
  short: 'Grid → change score → samples → area',
  output: 'A plan',
  guide: {
    tagline: 'Algorithms decide where to look; people give the answer',
    plain: [
      'eSBAE puts a dense grid of points over the area and runs several change detection methods on each point.',
      'Their combined <b>change score</b> is used to group the points and choose which ones people interpret.',
      'The area and its margin of error come from those interpreted points, not from the algorithms.',
    ],
    tools: [{ name: 'SEPAL JupyterLab', detail: 'The eSBAE notebooks run here (sepal-contrib/eSBAE_notebooks).' }],
    watch: 'The change score is not the answer. Only the interpreted samples give the area.',
    links: [{ label: 'SEPAL docs: eSBAE', url: 'https://docs.sepal.io/en/latest/workflows/eSBAE.html' }],
  },
  tasks: [{ label: 'Open the eSBAE overview', done: l => !!l.visited.esbaeIntro }],
  quiz: [],
  Controls,
  Results,
}