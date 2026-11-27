# Trident of Poseidon — Research Data Guide

All live charts, evaluation benchmarks, model behaviour traces, and progress logs on the landing page are driven directly by the JSON files in this directory. You can update the site continuously without touching any UI code:

- **`lab-config.json`** — Update the headline telemetry metrics (`94.2%`, `14.8M`, etc.), active release tag (`REV 2026.11`), and research pillars.
- **`evals.json`** — Add new model checkpoints, Pareto frontier points, horizon calibration curves, or sector precision bars. The interactive workbench automatically renders any new series or suite.
- **`behaviour.json`** — Add new model behaviour case studies (input signal, 4-stage reasoning graph, baseline vs. current comparison, and mechanistic audit notes).
- **`progress.json`** — Prepend new lab changelog entries (`Eval`, `Model`, `Dataset`, `Field Note`) to show constant research momentum.
