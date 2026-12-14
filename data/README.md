# Research data

The lab's first publication is based on the Statistics South Africa Labour
Market Dynamics in South Africa (LMDSA) and Quarterly Labour Force Survey
(QLFS) microdata. Its supplied analysis covers 2015Q1–2024Q4.

- **`../web_data/research_analysis.json`** — Source, methodology, caveats,
  summary findings, and headline indicators.
- **`../web_data/01_national_trends.json`** through
  **`../web_data/06_agegroup_trends.json`** — Quarterly data used by the
  publication's charts.
- **`lab-config.json`** — Site identity and homepage figures drawn from the
  published analysis.
- **`forecast-bundle.json`** — Compact modelling bundle extracted from
  `Wits-merSETA-DarkroomProject/redesigned-goggles` (`modelling_dataset_prepared.csv`,
  Clean-CAPI `candidate_models_predictions.csv`, `candidate_models_summary.csv`,
  `survey_noise_floors.csv`, and 2026Q2/2026Q3 SARB/BER/PMI macro reference anchors)
  for the client-side SARIMA/SARIMAX/Ensemble engine in `lib/forecast-engine.ts`.
- **`occupation-bundle.json`** — Quarterly occupation aggregates (2016Q1–2026Q3)
  across 10 SASCO major groups and top 40 SASCO-4 roles for occupation-level
  demand, salary, and ILO AI-exposure projections in `lib/occupation-engine.ts`.
