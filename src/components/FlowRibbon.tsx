
import { topicOfStep } from '../topics';
import { useLab } from '../state/LabContext';

/** The row above the map: what each step hands to the next, with the current step highlighted. */
export function FlowRibbon() {
  const { step, go } = useLab();
  
  const steps = topicOfStep(step).steps;
  const current = steps. findIndex(s => s.id === step);
  return (
    <div className="ribbon" aria-label="What each step produces">
      {steps.slice(1).map((st, k) => {
        const pos = k + 1;
        const state = pos === current ? 'now' : pos < current ? 'past' : '';
        return (
          <button key={st.id} type="button" className={'ribbon-item ' + state} onClick={() => go(st.id)} title={`Step ${st.n}: ${st.title}`}>
            <span className="ribbon-n">{st.n}</span>
            {st.output}
          </button>
        );
      })}
    </div>
  );
}
