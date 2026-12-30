import type {StepDef} from '../steps/types';
import { esbaeIntro} from './Intro'

/** The eSBAE topic, in order. We add one step per lesson. */
export const ESBAE_STEPS: StepDef[] = [esbaeIntro];