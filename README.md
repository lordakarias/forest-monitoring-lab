# Area Estimation Lab

Learn sample-based area estimation step by step, on a simulated landscape:

**mosaic → classification → map area → sample design → interpretation (CEO) → error matrix → bias-corrected area ± confidence interval**

Each step has a map, settings you can change, results that update, a plain-language guide, tasks and a short quiz. The statistics follow Olofsson et al. (2014), the method used by SEPAL's Stratified Area Estimator and by REDD+ reporting.

The landscape and all numbers are simulated in the browser. Because the lab knows the "truth", you can see how close each method gets, which you never can in real work.

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install      # once: downloads React, TypeScript, Vite and Vitest
npm run dev      # starts the lab at http://localhost:5173 and reloads when you save a file
npm test         # runs the unit tests for the statistics
npm run build    # makes the website in the dist/ folder
```

## Put it online with GitHub Pages

1. Create a new repository on GitHub, for example `area-estimation-lab`.
2. Push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "Area Estimation Lab"
   git branch -M main
   git remote add origin https://github.com/<your-user>/area-estimation-lab.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs the tests, builds the site and publishes it.
   After a minute or two the lab is at `https://<your-user>.github.io/area-estimation-lab/`.

Every later `git push` to `main` updates the site.

---

## How the code is organised

```
src/
  main.tsx              Starts React and loads the styles.
  App.tsx               The page layout: step menu | map + settings + results | guide.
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
    *.test.ts           Unit tests (Vitest). estimate.test.ts uses the Olofsson et al. (2014) example.

  state/
    LabContext.tsx      All settings in one place, and every result computed from them with useMemo.

  components/
    StepNav.tsx         Left menu.
    FlowRibbon.tsx      The row showing what each step hands to the next.
    MapCanvas.tsx       The map: draws layers and points on a <canvas>.
    GuidePanel.tsx      Right panel: guide, real tools, tasks, quiz, links.
    ui.tsx              Small reusable pieces: Slider, Segmented, Tile …
    colors.ts           How each layer is coloured.

  steps/                One file per workflow step.
    types.ts            The StepDef type every step follows.
    index.ts            The list of steps, in order.
    Overview.tsx … AreaEstimate.tsx
```

### Where to learn each React and TypeScript idea

| Idea | Look at |
|---|---|
| A component is a function that returns JSX | `components/StepNav.tsx` |
| Props, with a TypeScript type | `components/ui.tsx` (`SliderProps`) |
| Generic components (`<T>`) | `components/ui.tsx` (`Segmented<T>`) |
| `useState` | `steps/Interpret.tsx` (`showMap`) |
| `useMemo`: recompute only when inputs change | `state/LabContext.tsx` (the chain of results) |
| `useEffect` and cleaning up | `components/MapCanvas.tsx` (ResizeObserver) |
| `useRef` for a `<canvas>` | `components/MapCanvas.tsx`, `steps/Interpret.tsx` |
| Context: share state without passing props everywhere | `state/LabContext.tsx` (`LabProvider`, `useLab`) |
| Union types (`'dry' \| 'wet'`) | `lib/mosaic.ts`, `lib/sampling.ts` |
| Interfaces | `lib/estimate.ts` (`AreaEstimate`), `steps/types.ts` |
| Pure functions with unit tests | `lib/estimate.ts` + `lib/estimate.test.ts` |
| A list of modules with the same shape | `steps/index.ts` + `steps/types.ts` |

### Exercises: extend the lab

1. **Add the midway allocation** (FAO 2026 white paper, Section 2.3): each stratum gets the average of its equal and proportional share. Add `'midway'` to `AllocScheme` in `lib/sampling.ts`, write a test first, then add it to `ALLOC_LABELS`.
2. **Show the simple random sampling interval** next to the stratified one, as SEPAL's analysis tool does.
3. **Add a seventh class** to `lib/classes.ts`. What else must change?
4. **Export the sample as CSV** text in the Sample design step (PLOTID, LON, LAT, map_class), ready for Collect Earth Online.
5. **Add a new step**: for example "Two dates: change map", with strata stable forest, stable non-forest, loss and gain. Write a `StepDef` in `steps/` and add it to `steps/index.ts`.

---

## Sources

- Olofsson, P. et al. 2014. Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment* 148: 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- FAO. 2026. *Good practices in sample-based area estimation*, 2nd edition. https://doi.org/10.4060/ce2179en
- SEPAL documentation: https://sepal-doc.readthedocs.io/en/latest/workflows/index.html
- SEPAL–CEO area estimation manual: https://sepal-ceo.readthedocs.io/en/latest/intro.html
- AREA2: https://area2.readthedocs.io/
