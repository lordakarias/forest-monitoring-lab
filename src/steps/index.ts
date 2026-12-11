import { areaEstimate } from './AreaEstimate';
import { classifyStep } from './Classify';
import { errorMatrixStep } from './ErrorMatrix';
import { interpret } from './Interpret';
import { mapArea } from './MapArea';
import { mosaic } from './Mosaic';
import { overview } from './Overview';
import { sampleDesign } from './SampleDesign';
import type { StepDef } from './types';

/** The workflow, in order. To add a step: write a StepDef in its own file and add it here. */
export const STEPS: StepDef[] = [overview, mosaic, classifyStep, mapArea, sampleDesign, interpret, errorMatrixStep, areaEstimate];

export const stepById = (id: string): StepDef => STEPS.find(s => s.id === id) ?? STEPS[0];
