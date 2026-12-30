import { FlowRibbon } from './components/FlowRibbon';
import { GuidePanel } from './components/GuidePanel';
import { MapCanvas } from './components/MapCanvas';
import { StepNav } from './components/StepNav';
//import { stepById, STEPS } from './steps';
import { ALL_STEPS, stepById } from './topics';
import { LabProvider, useLab } from './state/LabContext';

/** Count finished tasks across all steps, for the pill in the header. */
function Progress() {
  const lab = useLab();
  //const all = STEPS.flatMap(s => s.tasks);
  const all = ALL_STEPS.flatMap(s => s.tasks);
  const done = all.filter(t => t.done(lab)).length;
  return <span className="pill">Tasks <b>{done}</b>/{all.length}</span>;
}

/** The page layout: menu | map, settings and results | guide. */
function Shell() {
  const { step } = useLab();
  const st = stepById(step);
  const { Controls, Results } = st;
  return (
    <div className="wrap">
      <header className="top">
        <div className="brand">
          <h1><b>Forest</b> Monitoring Lab</h1>
          <span>Forest Monitoring, step by step, on a simulated landscape</span>
        </div>
        <span className="grow" />
        <Progress />
        <span className="pill">Simulated data · simplified models</span>
      </header>
      <div className="app">
        <StepNav />
        <main className="center">
          <FlowRibbon />
          <MapCanvas />
          <section className="work card" aria-live="polite">
            <Controls />
            <Results />
          </section>
        </main>
        <GuidePanel />
      </div>
      <footer>
        The landscape and all numbers are simulated in your browser. Estimators follow Olofsson et al. (2014). For the real tools see the
        {' '}<a href="https://sepal-doc.readthedocs.io/en/latest/workflows/index.html" target="_blank" rel="noopener">SEPAL documentation</a> and
        {' '}<a href="https://collect.earth" target="_blank" rel="noopener">Collect Earth Online</a>.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LabProvider>
      <Shell />
    </LabProvider>
  );
}
