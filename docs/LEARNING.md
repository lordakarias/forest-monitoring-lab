# Learning React and TypeScript with this project

This codebase is small, tested and organised by responsibility, so it works well as study material. This page shows where each idea appears and suggests exercises.

## Code map

```
src/
  main.tsx              Starts React and loads the styles.
  App.tsx               The page layout: menu | map + settings + results | guide.
  topics.ts             The topics in the left menu (ready or planned).
  styles.css            All styles. Colours are CSS variables, with a dark theme.

  lib/                  Plain TypeScript: no React. Easy to test.
    rng.ts              Seeded random numbers and smooth noise.
    classes.ts          The six IPCC land-use classes and which ones get confused.
    landscape.ts        Builds the simulated "true" landscape.
    mosaic.ts           Which pixels have no clear view in a season.
    classify.ts         Simulates a classifier: mistakes at borders, between similar classes, in cloud gaps.
    sampling.ts         Sample size (Olofsson), allocation, stratified random sampling.
    interpret.ts        Reference labels, with an interpreter error rate.
    estimate.ts         Error matrix and bias-corrected area with confidence intervals.
    *.test.ts           Unit tests (Vitest).

  state/
    LabContext.tsx      All settings in one place, and every result computed from them with useMemo.

  components/
    StepNav.tsx         Left menu: collapsible topics with their steps.
    FlowRibbon.tsx      The row showing what each step hands to the next.
    MapCanvas.tsx       The map: draws layers and points on a <canvas>.
    GuidePanel.tsx      Right panel: guide, real tools, tasks, quiz, links.
    ui.tsx              Small reusable pieces: Slider, Segmented, Tile …
    colors.ts           How each layer is coloured.

  steps/                One file per workflow step.
    types.ts            The StepDef type every step follows.
    index.ts            The list of steps, in order.
```

Data flows one way: a control changes the settings → `LabContext` recomputes the results → every component redraws.

## Where to find each idea

| Idea | Look at |
|---|---|
| A component is a function that returns JSX | `components/ui.tsx` (`Tile`) |
| Props, with a TypeScript type | `components/ui.tsx` (`SliderProps`) |
| Generic components (`<T>`) | `components/ui.tsx` (`Segmented<T>`) |
| `useState` | `components/StepNav.tsx` (which topics are open) |
| `useMemo`: recompute only when inputs change | `state/LabContext.tsx` (the chain of results) |
| `useEffect` and cleanup | `components/MapCanvas.tsx` (ResizeObserver) |
| `useRef` for a `<canvas>` | `components/MapCanvas.tsx`, `steps/Interpret.tsx` |
| Context: share state without passing props everywhere | `state/LabContext.tsx` (`LabProvider`, `useLab`) |
| Union types (`'dry' \| 'wet'`) | `lib/mosaic.ts`, `lib/sampling.ts` |
| Interfaces | `lib/estimate.ts` (`AreaEstimate`), `steps/types.ts` |
| Pure functions with unit tests | `lib/estimate.ts` + `lib/estimate.test.ts` |
| A list of modules with the same shape | `steps/index.ts`, `topics.ts` |

## Exercises

1. **Add the midway allocation**: each stratum gets the average of its equal and proportional share. Add `'midway'` to `AllocScheme` in `lib/sampling.ts`, write a test first, then add it to `ALLOC_LABELS`.
2. **Show the simple random sampling interval** next to the stratified one.
3. **Add a seventh class** to `lib/classes.ts`. What else must change?
4. **Export the sample as CSV** text in the Sample design step (PLOTID, LON, LAT, map_class), ready for Collect Earth Online.
5. **Add a new step or topic**: write a `StepDef` in `steps/`, add it to `steps/index.ts`, and register the topic in `topics.ts`.
