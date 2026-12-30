import { useEffect, useState } from 'react';
//import { stepById, STEPS } from '../steps';
import { stepById, topicOfStep } from '../topics';
import { CHANNEL } from '../steps/types';
import { useLab } from '../state/LabContext';

/** The right-hand panel: plain-language explanation, real tools, a warning, tasks, a quiz and links. */
export function GuidePanel() {
  const lab = useLab();
  const st = stepById(lab.step);
  const g = st.guide;
  //const idx = STEPS.indexOf(st);
  //const next = STEPS[idx + 1];
  const steps = topicOfStep(lab.step).steps;
  const idx = steps.indexOf(st);
  const next = steps[idx + 1];

  return (
    <aside className="card guide" aria-label="Guide">
      <span className="eyebrow">{st.n === 0 ? 'Start' : `Step ${st.n} of ${steps.length - 1}`}</span>
      <h2>{st.title}</h2>
      <p className="tagline">{g.tagline}</p>
      {g.plain.map((p, k) => <p key={k} dangerouslySetInnerHTML={{ __html: p }} />)}

      <h3 className="eyebrow">In the real tools</h3>
      <dl className="tools">
        {g.tools.map(t => <div key={t.name}><dt>{t.name}</dt><dd>{t.detail}</dd></div>)}
      </dl>
      <div className="callout warn"><b>Watch out</b>{g.watch}</div>

      {g.video && (
        <a className="video" href={g.video.url || CHANNEL} target="_blank" rel="noopener">
          <span className="vthumb" aria-hidden="true"><span className="play" /><span className="ep">EP {String(g.video.ep).padStart(2, '0')}</span></span>
          <span className="vtxt"><span className="eyebrow">Video lesson</span><b>{g.video.title}</b><span className="muted small">{g.video.url ? `About ${g.video.min} min` : `Coming soon · about ${g.video.min} min · opens the SEPAL channel`}</span></span>
        </a>
      )}

      <h3 className="eyebrow">Try this</h3>
      <ul className="tasks">
        {st.tasks.map(t => {
          const ok = t.done(lab);
          return <li key={t.label} className={ok ? 'done' : ''}><span className="box">{ok ? '✓' : ''}</span>{t.label}</li>;
        })}
      </ul>

      <Quiz key={st.id} />

      <h3 className="eyebrow">Read more</h3>
      <ul className="links">
        {g.links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener">{l.label} ↗</a></li>)}
      </ul>
      {next && <button type="button" className="btn primary" onClick={() => lab.go(next.id)}>Next: {next.title} →</button>}
    </aside>
  );
}

/** Questions for the current step. Answers are kept only while the page is open. */
function Quiz() {
  const { step } = useLab();
  const qs = stepById(step).quiz;
  const [answers, setAnswers] = useState<(number | null)[]>(() => qs.map(() => null));
  useEffect(() => setAnswers(qs.map(() => null)), [qs]);
  if (!qs.length) return null;
  return (
    <>
      <h3 className="eyebrow">Check yourself</h3>
      {qs.map((q, k) => {
        const a = answers[k];
        return (
          <div key={q.q} className="quiz">
            <p className="q">{q.q}</p>
            {q.options.map((o, j) => (
              <button
                key={o}
                type="button"
                className={'qopt ' + (a === null ? '' : j === q.answer ? 'right' : j === a ? 'wrong' : '')}
                disabled={a !== null}
                onClick={() => setAnswers(prev => prev.map((v, n) => (n === k ? j : v)))}
              >
                {o}
              </button>
            ))}
            {a !== null && <p className="small"><b>{a === q.answer ? 'Right.' : 'Not quite.'}</b> {q.why}</p>}
          </div>
        );
      })}
    </>
  );
}
