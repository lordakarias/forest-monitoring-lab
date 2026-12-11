# Forest Monitoring Lab

[![Deploy](https://github.com/lordakarias/forest-monitoring-lab/actions/workflows/deploy.yml/badge.svg)](https://github.com/lordakarias/forest-monitoring-lab/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)

An interactive, browser-based lab for learning how forest area and forest change are estimated from satellite maps and reference samples.

**Live demo:** https://lordakarias.github.io/forest-monitoring-lab/

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Topics](#topics)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Disclaimer](#disclaimer)
- [References](#references)
- [Author](#author)

## Overview

Forest Monitoring Lab walks users through a complete remote sensing workflow on a simulated landscape. Each setting can be changed and every downstream result updates immediately, so users can see how design choices affect the final estimate.

Because the simulated landscape has a known ground truth, the lab can show how close each estimate comes to the true value — something that is not possible with real data.

The statistical methods follow Olofsson et al. (2014), the approach commonly used for REDD+ activity data and in SEPAL's stratified area estimator.

## Features

- **Step-by-step workflow** from image mosaic to bias-corrected area with confidence intervals.
- **Interactive map** showing reference data, mosaic, classification and sample points.
- **Live results**: sample size, allocation, error matrix, accuracies and area estimates.
- **Built-in guidance** for every step: explanation, links to the real tools, common mistakes, tasks and a short quiz.
- **Progress tracking** stored locally in the browser.
- **Tested estimators**: unit tests reproduce the worked example in Olofsson et al. (2014).
- **No installation for users**: runs entirely in the browser; no server or data upload.

## Topics

| Topic | Status |
|---|---|
| Area estimation workflow (8 steps) | Available |
| Forest change (two dates) | Planned |
| Time series with CCDC | Planned |
| eSBAE (probability-based strata) | Planned |

The area estimation workflow covers: mosaic → classification → map area → sample design → interpretation → error matrix → area estimate ± confidence interval.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20 or later
- npm (included with Node.js)

### Installation

```bash
git clone https://github.com/lordakarias/forest-monitoring-lab.git
cd forest-monitoring-lab
npm install
```

### Run locally

```bash
npm run dev
```

Then open http://localhost:5173.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm test` | Run the unit tests |
| `npm run build` | Type-check and build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```
src/
├── App.tsx            Page layout (navigation, map and results, guide)
├── main.tsx           Application entry point
├── topics.ts          Topic registry for the navigation menu
├── styles.css         Global styles and theme variables
├── components/        Reusable UI components (map, navigation, guide, controls)
├── lib/               Simulation and statistics (framework-independent, unit-tested)
├── state/             Shared application state (React Context)
└── steps/             One module per workflow step
```

The simulation and statistics in `lib/` have no dependency on React and can be tested or reused on their own.

## Testing

```bash
npm test
```

Tests use [Vitest](https://vitest.dev). The estimator tests check the area estimates, confidence intervals and accuracies against the published example in Olofsson et al. (2014).

## Deployment

The site is deployed to GitHub Pages by GitHub Actions (`.github/workflows/deploy.yml`). Every push to `main` installs dependencies, runs the tests, builds the site and publishes it.

## Roadmap

- [x] Area estimation workflow
- [x] Collapsible topic navigation
- [ ] Forest change (two dates) with buffer stratum
- [ ] Good-practice topics based on current guidance on sample-based area estimation
- [ ] Time series change detection (CCDC)
- [ ] eSBAE workflow

## Contributing

Suggestions, corrections and bug reports are welcome. Please [open an issue](https://github.com/lordakarias/forest-monitoring-lab/issues) describing the problem or idea. For code changes, fork the repository, create a branch, and open a pull request; make sure `npm test` and `npm run build` pass.

## Disclaimer

This is an independent educational project. It is not an official product of FAO, SEPAL or any other organisation.

All landscapes, maps and figures are simulated, and the models are intentionally simplified for teaching. Results from this lab must not be used for reporting. For real assessments, use operational tools such as [SEPAL](https://sepal.io) and [Collect Earth Online](https://collect.earth) with real data.

## References

- Olofsson, P., Foody, G. M., Herold, M., Stehman, S. V., Woodcock, C. E., & Wulder, M. A. (2014). Good practices for estimating area and assessing accuracy of land change. *Remote Sensing of Environment*, 148, 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- FAO. (2026). *Good practices in sample-based area estimation* (2nd ed.). https://doi.org/10.4060/ce2179en
- SEPAL documentation — Workflows. https://sepal-doc.readthedocs.io/en/latest/workflows/index.html
- SEPAL–CEO area estimation manual. https://sepal-ceo.readthedocs.io/en/latest/intro.html
- AREA2 documentation. https://area2.readthedocs.io/

## Author

**Zekarias Teshome** — [@lordakarias](https://github.com/lordakarias)
