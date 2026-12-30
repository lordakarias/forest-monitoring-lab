import { STEPS } from './steps';
import type { StepDef } from './steps/types';
import { ESBAE_STEPS} from './steps-esbae';
/**
 * A topic is one group in the left menu (for example "Area estimation workflow").
 * - status 'ready': the topic has steps you can open.
 * - status 'planned': it shows in the menu as "coming soon", so learners see what is next.
 *
 * To add a new topic later:
 *   1. Write its steps (StepDef files) in their own folder, e.g. src/steps-change/.
 *   2. Add one entry to TOPICS below with status 'ready' and its steps.
 */
export interface TopicDef {
  id: string;
  title: string;
  /** One line under the title. */
  short: string;
  status: 'ready' | 'planned';
  steps: StepDef[];
}

export const TOPICS: TopicDef[] = [
  {
    id: 'area',
    title: 'Area estimation workflow',
    short: 'Map → sample → interpret → area ± CI',
    status: 'ready',
    steps: STEPS,
  },
    {
    id: 'esbae',
    title: 'eSBAE (probability strata)',
    short: 'Systematic grid + change probability',
    status: 'ready',
    steps: ESBAE_STEPS,
  },
  {
    id: 'change',
    title: 'Forest change (two dates)',
    short: 'Loss and gain area, buffer stratum',
    status: 'planned',
    steps: [],
  },
  {
    id: 'ccdc',
    title: 'Time series with CCDC',
    short: 'Breaks, segments and change dates',
    status: 'planned',
    steps: [],
  },

];

/** The topic that holds a step id (used to open the right group). */
export const topicOfStep = (stepId: string): TopicDef =>
  TOPICS.find(t => t.steps.some(s => s.id === stepId)) ?? TOPICS[0];
