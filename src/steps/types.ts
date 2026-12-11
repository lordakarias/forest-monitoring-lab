import type { FC } from 'react';
import type { Lab, StepId } from '../state/LabContext';

/** The teaching text shown in the right-hand panel. */
export interface Guide {
  tagline: string;
  /** Short paragraphs in plain words. May contain <b>…</b>. */
  plain: string[];
  /** Where this happens in the real tools (SEPAL, Earth Engine, Collect Earth Online). */
  tools: { name: string; detail: string }[];
  /** The most common mistake at this step. */
  watch: string;
  links: { label: string; url: string }[];
  video?: { ep: number; title: string; min: number; url?: string };
}

/** A small "try this" task. `done` looks at the lab's state and says whether it is finished. */
export interface Task {
  label: string;
  done: (lab: Lab) => boolean;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

/** Everything one workflow step needs. Add a new step by writing one of these. */
export interface StepDef {
  id: StepId;
  n: number;
  title: string;
  /** One line under the title in the left menu. */
  short: string;
  /** What this step hands to the next one (shown in the flow ribbon). */
  output: string;
  guide: Guide;
  tasks: Task[];
  quiz: QuizQuestion[];
  /** The settings for this step. */
  Controls: FC;
  /** The numbers, tables and charts for this step. */
  Results: FC;
}

export const LINKS = {
  sepalWorkflows: { label: 'SEPAL docs: workflows', url: 'https://sepal-doc.readthedocs.io/en/latest/workflows/index.html' },
  sepalCeoManual: { label: 'SEPAL–CEO area estimation manual', url: 'https://sepal-ceo.readthedocs.io/en/latest/intro.html' },
  area2: { label: 'AREA2 docs (sampling and estimators)', url: 'https://area2.readthedocs.io/' },
  olofsson: { label: 'Olofsson et al. 2014, Good practices for estimating area', url: 'https://doi.org/10.1016/j.rse.2014.02.015' },
  faoPaper: { label: 'FAO 2026, Good practices in sample-based area estimation', url: 'https://doi.org/10.4060/ce2179en' },
  ceo: { label: 'Collect Earth Online', url: 'https://collect.earth' },
};

export const CHANNEL = 'https://www.youtube.com/channel/UCtpxScciUj0fjMmhpYsAZbA/featured';
