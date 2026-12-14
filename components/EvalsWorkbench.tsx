"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { getForecastEngine, type CovidRegime } from "@/lib/forecast-engine";

type EvalTarget =
  | "official_rate"
  | "expanded_rate"
  | "employed_k"
  | "labour_force_k";

const TARGET_LABELS: Record<EvalTarget, string> = {
  official_rate: "Official Rate (pp)",
  expanded_rate: "Expanded Rate (pp)",
  employed_k: "Employment (% 100·ln)",
  labour_force_k: "Labour Force (% 100·ln)",
};

const SUBSET_LABELS: Record<string, string> = {
  clean_capi: "Clean CAPI (Primary)",
  post_cati: "Post-CATI CAPI (2022Q2+)",
  micro_clean_capi: "Microdata Clean CAPI",
  all_oos: "All Out-of-Sample (incl. Shock)",
};

export function EvalsWorkbench() {
  const engine = useMemo(() => getForecastEngine(), []);
  const [target, setTarget] = useState<EvalTarget>("official_rate");
  const [regime, setRegime] = useState<CovidRegime>("ex_2020");
  const [subset, setSubset] = useState<string>("clean_capi");

  const filteredSummaries = useMemo(() => {
    return engine.summaryRows
      .filter(
        (r) =>
          r.target === target &&
          r.covid_regime === regime &&
          r.eval_subset === subset
      )
      .sort((a, b) => Number(a.rmse) - Number(b.rmse));
  }, [engine.summaryRows, regime, subset, target]);

  const targetNoiseRows = useMemo(
    () => engine.noiseRows.filter((r) => r.target === target),
    [engine.noiseRows, target]
  );

  return (
    <section className="bg-[#F5F2EA] text-[#171717] pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <header className="pb-8 border-b border-[#171717]/12 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
              EVALUATIONS · ROLLING-ORIGIN CROSS-VALIDATION &amp; NOISE FLOORS
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#171717] mb-4">
              Out-of-Sample Model Benchmarks
            </h1>
            <p className="text-sm sm:text-base text-[#6E6D66] max-w-2xl leading-relaxed">
              Candidate model accuracy evaluated against Stats SA QLFS survey
              sampling noise floors across Clean-CAPI, Post-CATI, and full
              out-of-sample regimes.
            </p>
          </div>
          <Link
            href="/forecasts"
            className="font-mono text-xs uppercase tracking-widest text-[#5E7361] pb-1 border-b border-[#5E7361] hover:opacity-80 self-start lg:self-end"
          >
            Open Live SARIMA Forecaster →
          </Link>
        </header>

        <div className="flex flex-wrap items-baseline justify-between gap-6 pb-6 mb-10 border-b border-[#171717]/12">
          <div className="flex flex-wrap gap-6">
            {(Object.keys(TARGET_LABELS) as EvalTarget[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTarget(key)}
                className={`pb-1.5 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                  target === key
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                {TARGET_LABELS[key]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-baseline gap-6">
            <select
              value={subset}
              onChange={(e) => setSubset(e.target.value)}
              aria-label="Evaluation Subset"
              className="bg-transparent border-b border-[#171717]/25 pb-1 font-mono text-xs text-[#171717] focus:outline-none cursor-pointer"
            >
              {Object.entries(SUBSET_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>

            <div className="flex gap-5">
              {(
                [
                  ["ex_2020", "Exclude 2020"],
                  ["with_2020", "Include 2020"],
                ] as const
              ).map(([rKey, label]) => (
                <button
                  key={rKey}
                  type="button"
                  onClick={() => setRegime(rKey)}
                  className={`pb-1 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                    regime === rKey
                      ? "border-[#5E7361] text-[#171717] font-medium"
                      : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-16 overflow-x-auto">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#171717]">
              {TARGET_LABELS[target]} — {SUBSET_LABELS[subset]}
            </h2>
            <span className="font-mono text-xs text-[#6E6D66]">
              Sorted by lowest out-of-sample RMSE
            </span>
          </div>

          <table className="w-full text-left border-collapse text-xs border-y border-[#171717]/12">
            <thead>
              <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                <th className="py-3 pr-3">Model ID</th>
                <th className="py-3 px-3 text-right">Evals (n)</th>
                <th className="py-3 px-3 text-right">RMSE</th>
                <th className="py-3 px-3 text-right">MAE</th>
                <th className="py-3 px-3 text-right">Bias</th>
                <th className="py-3 px-3 text-right">Survey SE Floor</th>
                <th className="py-3 px-3 text-right">Noise MSE Share</th>
                <th className="py-3 pl-3 text-right">Signal Gap RMSE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/10">
              {filteredSummaries.map((row, idx) => (
                <tr
                  key={row.model_id}
                  className={idx === 0 ? "bg-[#5E7361]/[0.06]" : undefined}
                >
                  <td className="py-2.5 pr-3 font-mono font-medium text-[#171717]">
                    {row.model_id}
                    {idx === 0 && (
                      <span className="ml-2 text-[10px] uppercase text-[#5E7361]">
                        Top RMSE
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                    {row.n_eval}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold">
                    {Number(row.rmse).toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {Number(row.mae).toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                    {Number(row.bias) >= 0 ? "+" : ""}
                    {Number(row.bias).toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                    {Number(row.survey_se_floor).toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#5E7361]">
                    {Number(row.noise_mse_share_pct).toFixed(1)}%
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono">
                    {Number(row.signal_gap_rmse).toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto">
          <div className="mb-4">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#171717]">
              Stats SA QLFS Survey Sampling Noise Floors
            </h2>
            <p className="text-xs text-[#6E6D66] mt-1">
              Irreducible Taylor-linearised sampling error across survey modes
              (2015Q1–2024Q4 microdata).
            </p>
          </div>
          <table className="w-full text-left border-collapse text-xs border-y border-[#171717]/12">
            <thead>
              <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                <th className="py-3 pr-3">Regime</th>
                <th className="py-3 px-3 text-right">Quarters</th>
                <th className="py-3 px-3 text-right">Avg Sample (n)</th>
                <th className="py-3 px-3 text-right">Mean SE</th>
                <th className="py-3 px-3 text-right">RMS SE Floor</th>
                <th className="py-3 pl-3 text-right">QoQ Noise (ρ=0.5)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/10">
              {targetNoiseRows.map((nr) => (
                <tr key={nr.regime}>
                  <td className="py-2.5 pr-3 font-medium text-[#171717]">
                    {nr.regime}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                    {nr.n_quarters}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                    {Number(nr.avg_n_obs).toLocaleString("en-US")}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {Number(nr.mean_se).toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#5E7361]">
                    {Number(nr.rms_se_floor).toFixed(4)}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono text-[#6E6D66]">
                    {Number(nr.qoq_noise_rho05).toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
