import { useEffect, useState } from 'react';
import { topicOfStep, TOPICS, type TopicDef } from '../topics';
import { useLab, type Lab } from '../state/LabContext';

/** The left-hand menu: one collapsible group per topic, with the steps inside. */
export function StepNav() {
  const lab = useLab();
  const active = topicOfStep(lab.step).id;
  // Which groups are open. The topic you are working in starts open.
  const [open, setOpen] = useState<Record<string, boolean>>({ [active]: true });

  // If you jump to a step in another topic, open that topic too.
  useEffect(() => setOpen(o => (o[active] ? o : { ...o, [active]: true })), [active]);

  const toggle = (id: string) => setOpen(o => ({ ...o, [id]: !o[id] }));

  return (
    <nav className="card nav" aria-label="Topics and steps">
      <span className="eyebrow">Topics</span>
      {TOPICS.map(t => (
        <TopicGroup key={t.id} topic={t} lab={lab} open={!!open[t.id]} onToggle={() => toggle(t.id)} />
      ))}
    </nav>
  );
}

function TopicGroup({ topic, lab, open, onToggle }: { topic: TopicDef; lab: Lab; open: boolean; onToggle: () => void }) {
  const tasks = topic.steps.flatMap(s => s.tasks);
  const done = tasks.filter(t => t.done(lab)).length;
  const bodyId = `topic-${topic.id}`;

  return (
    <div className={'topic' + (topic.status === 'planned' ? ' planned' : '')}>
      <button type="button" className="topic-head" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
        <span className="chev" aria-hidden="true">▸</span>
        <span className="t">{topic.title}<span className="s">{topic.short}</span></span>
        {topic.status === 'ready'
          ? <span className={'chk' + (done === tasks.length ? ' full' : '')}>{done}/{tasks.length}</span>
          : <span className="soon">soon</span>}
      </button>

      {open && (
        <div id={bodyId}>
          {topic.status === 'planned' ? (
            <p className="topic-note">Coming soon. This topic will follow the same pattern: steps on the left, a demo in the centre, a guide on the right.</p>
          ) : (
            <ol>
              {topic.steps.map(st => {
                const d = st.tasks.filter(x => x.done(lab)).length;
                const full = d === st.tasks.length;
                return (
                  <li key={st.id}>
                    <button type="button" aria-current={lab.step === st.id ? 'step' : undefined} onClick={() => lab.go(st.id)}>
                      <i className={full ? 'full' : lab.visited[st.id] ? 'seen' : ''}>{full ? '✓' : st.n}</i>
                      <span className="t">{st.title}<span className="s">{st.short}</span></span>
                      <span className={'chk' + (full ? ' full' : '')}>{d}/{st.tasks.length}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
