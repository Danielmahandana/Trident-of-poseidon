"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { OccupationForecastPanel } from "@/components/OccupationForecastPanel";
import {
  getForecastEngine,
  type MacroInputs,
  type ModelChoice,
  type PathMode,
} from "@/lib/forecast-engine";

function humanPeriod(period: string): string {
  return `${period.slice(4)} ${period.slice(0, 4)}`;
}

function compactPeriod(period: string): string {
  return `${period.slice(4)}:${period.slice(2, 4)}`;
}

function formatMillions(kVal: number): string {
  return `${(kVal / 1000).toFixed(2)}M`;
}

function formatSigned(val: number, decimals = 2, suffix = ""): string {
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(decimals)}${suffix}`;
}

function deltaToneClass(delta: number, goodWhenNegative: boolean): string {
  if (Math.abs(delta) < 0.005) return "text-[#6E6D66]";
  const isGood =
    (delta < 0 && goodWhenNegative) || (delta > 0 && !goodWhenNegative);
  return isGood ? "text-[#5E7361]" : "text-[#9E6C57]";
}

export function ForecastWorkbench() {
  const engine = useMemo(() => getForecastEngine(), []);
  const dashboard = useMemo(() => engine.getDashboardPayload(), [engine]);

  const livePreset = useMemo(
    () =>
      dashboard.presets.find((p) => p.id === "live") ?? dashboard.presets[0],
    [dashboard.presets]
  );

  const [exclude2020, setExclude2020] = useState(true);
  const [horizonQuarters, setHorizonQuarters] = useState(
    dashboard.default_horizon_quarters || 10
  );
  const [pathMode, setPathMode] = useState<PathMode>("mean_reverting");
  const [modelChoice, setModelChoice] = useState<ModelChoice>(
    dashboard.default_model_choice || "sarima"
  );
  const [chartTarget, setChartTarget] = useState<"official_rate" | "employed_k">(
    "official_rate"
  );
  const [tableView, setTableView] = useState<"quarterly" | "annual" | "models">(
    "quarterly"
  );
  const [activeTab, setActiveTab] = useState<"macro" | "occupations">("macro");
  const [activePreset, setActivePreset] = useState<string>("live");
  const [inputs, setInputs] = useState<MacroInputs>(() => ({
    ...livePreset.values,
  }));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const simulation = useMemo(() => {
    const isLiveDefault =
      activePreset === "live" &&
      dashboard.sliders.every(
        (s) => Math.abs(inputs[s.key] - s.baseline) <= 1e-6
      );
    return engine.simulateScenario(isLiveDefault ? null : inputs, {
      exclude2020,
      horizonQuarters,
      pathMode,
      modelChoice,
    });
  }, [
    activePreset,
    dashboard.sliders,
    engine,
    exclude2020,
    horizonQuarters,
    inputs,
    modelChoice,
    pathMode,
  ]);

  const baselineSlice = useMemo(() => {
    const raw = exclude2020
      ? dashboard.baseline.ex_2020
      : dashboard.baseline.with_2020;
    const offSeries = raw.official_rate.series.slice(0, horizonQuarters);
    const empSeries = raw.employed_k.series.slice(0, horizonQuarters);
    return {
      officialSeries: offSeries,
      employedSeries: empSeries,
      endEmp: empSeries[empSeries.length - 1],
      models: raw.official_rate.models,
    };
  }, [dashboard.baseline, exclude2020, horizonQuarters]);

  const handlePreset = (presetId: string) => {
    const found = dashboard.presets.find((p) => p.id === presetId);
    if (!found) return;
    setActivePreset(presetId);
    setInputs({ ...found.values });
    setModelChoice(presetId === "live" ? "sarima" : "sarimax");
  };

  const handleSliderChange = (key: keyof MacroInputs, val: number) => {
    setActivePreset("");
    setInputs((prev) => ({ ...prev, [key]: val }));
    if (modelChoice === "sarima") {
      setModelChoice("sarimax");
    }
  };

  const handleReset = () => {
    setActivePreset("live");
    setModelChoice("sarima");
    setExclude2020(true);
    setPathMode("mean_reverting");
    setHorizonQuarters(dashboard.default_horizon_quarters || 10);
    setInputs({ ...livePreset.values });
  };

  const handleExportCsv = () => {
    const header = [
      "period",
      "model_choice",
      "covid_regime",
      "official_rate_nsa",
      "official_rate_sa",
      "pi80_lo",
      "pi80_hi",
      "pi95_lo",
      "pi95_hi",
      "employed_k_nsa",
      "jobs_vs_2026q2_k",
    ].join(",");
    const rows = simulation.official_rate.series.map((pt, idx) => {
      const emp = simulation.employed_k.series[idx];
      return [
        pt.period,
        simulation.model_choice,
        simulation.covid_regime,
        pt.pred_nsa.toFixed(2),
        pt.pred_sa.toFixed(2),
        pt.pi80[0].toFixed(2),
        pt.pi80[1].toFixed(2),
        pt.pi95[0].toFixed(2),
        pt.pi95[1].toFixed(2),
        emp.pred_nsa.toFixed(1),
        emp.jobs_vs_base_nsa_k.toFixed(1),
      ].join(",");
    });
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sa_labour_forecast_${simulation.model_choice}_${simulation.covid_regime}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const off = simulation.official_rate;
  const q3 = off.production.q3;
  const focusOff = off.production.q4_2027 || off.production.end;
  const endOff = off.production.end;
  const empQ3 = simulation.employed_k.q3;
  const focusEmp = simulation.employed_k.q4_2027 || simulation.employed_k.end;
  const yr2027 = simulation.annual_summary.find((a) => a.year === 2027);
  const netChange = endOff.pred_nsa - off.base_nsa;
  const empDiffVsSarima = Math.round(
    simulation.employed_k.end.pred_nsa - baselineSlice.endEmp.pred_nsa
  );

  const modelTag =
    simulation.model_choice === "sarima"
      ? "SARIMA"
      : simulation.model_choice === "sarimax"
      ? "SARIMAX (Macro Scenario)"
      : "Macro Ensemble";

  const isOff = chartTarget === "official_rate";
  const chartData = useMemo(() => {
    type HistPt = {
      period: string;
      nsa: number;
      sa: number;
      shock: boolean;
    };
    type FcstPt = {
      period: string;
      nsa: number;
      sa: number;
      pi80: [number, number];
      pi95: [number, number];
    };

    const hist: HistPt[] = isOff
      ? dashboard.history.official_rate
          .filter((r) => r.year >= 2019)
          .map((r) => ({
            period: r.period,
            nsa: r.official_rate_nsa,
            sa: r.official_rate_sa,
            shock: r.covid_cati_shock,
          }))
      : dashboard.history.employed_k
          .filter((r) => r.year >= 2019)
          .map((r) => ({
            period: r.period,
            nsa: r.employed_k_nsa,
            sa: r.employed_k_sa,
            shock: r.year === 2020 || r.year === 2021,
          }));

    const fcst: FcstPt[] = isOff
      ? simulation.official_rate.series.map((pt) => ({
          period: pt.period,
          nsa: pt.pred_nsa,
          sa: pt.pred_sa,
          pi80: pt.pi80,
          pi95: pt.pi95,
        }))
      : simulation.employed_k.series.map((pt) => ({
          period: pt.period,
          nsa: pt.pred_nsa,
          sa: pt.pred_sa,
          pi80: pt.pi80,
          pi95: pt.pi95,
        }));

    const baseLine = isOff
      ? baselineSlice.officialSeries.map((pt) => ({
          period: pt.period,
          nsa: pt.pred_nsa,
        }))
      : baselineSlice.employedSeries.map((pt) => ({
          period: pt.period,
          nsa: pt.pred_nsa,
        }));

    const all = [
      ...hist.map((p) => ({
        ...p,
        isFcst: false as const,
        pi80: null,
        pi95: null,
      })),
      ...fcst.map((p) => ({ ...p, shock: false, isFcst: true as const })),
    ];

    const values: number[] = [];
    all.forEach((p) => {
      values.push(p.nsa, p.sa);
      if (p.pi95) values.push(p.pi95[0], p.pi95[1]);
    });
    baseLine.forEach((p) => values.push(p.nsa));

    const minRaw = Math.min(...values);
    const maxRaw = Math.max(...values);
    const span = Math.max(1e-3, maxRaw - minRaw);
    const yMin = isOff
      ? Math.floor((minRaw - span * 0.08) * 2) / 2
      : Math.floor((minRaw - span * 0.08) / 250) * 250;
    const yMax = isOff
      ? Math.ceil((maxRaw + span * 0.08) * 2) / 2
      : Math.ceil((maxRaw + span * 0.08) / 250) * 250;

    return { hist, fcst, baseLine, all, yMin, yMax };
  }, [baselineSlice, dashboard.history, isOff, simulation]);

  const W = 760;
  const H = 330;
  const pad = { top: 24, right: 58, bottom: 40, left: 54 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const totalN = chartData.all.length;
  const xAt = (idx: number) =>
    pad.left + (idx / Math.max(1, totalN - 1)) * plotW;
  const yAt = (val: number) =>
    pad.top +
    ((chartData.yMax - val) / Math.max(1e-6, chartData.yMax - chartData.yMin)) *
      plotH;

  const anchorIdx = chartData.hist.length - 1;
  const xAnchor = xAt(anchorIdx);
  const lastActual = chartData.hist[anchorIdx];

  const buildFanPath = (key: "pi80" | "pi95") => {
    const topPts: [number, number][] = [[xAnchor, yAt(lastActual.nsa)]];
    const botPts: [number, number][] = [[xAnchor, yAt(lastActual.nsa)]];
    chartData.fcst.forEach((fp, i) => {
      const x = xAt(chartData.hist.length + i);
      topPts.push([x, yAt(fp[key][1])]);
      botPts.unshift([x, yAt(fp[key][0])]);
    });
    return (
      [...topPts, ...botPts]
        .map(
          (pt, idx) =>
            `${idx === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`
        )
        .join(" ") + " Z"
    );
  };

  const shockIndices = chartData.hist
    .map((p, i) => (p.shock ? i : -1))
    .filter((i) => i >= 0);

  const histPath = chartData.hist
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.nsa).toFixed(1)}`
    )
    .join(" ");

  const saPath = chartData.all
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.sa).toFixed(1)}`
    )
    .join(" ");

  const fcstPath = [
    [xAnchor, yAt(lastActual.nsa)] as [number, number],
    ...chartData.fcst.map(
      (fp, i) => [xAt(chartData.hist.length + i), yAt(fp.nsa)] as [number, number]
    ),
  ]
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`
    )
    .join(" ");

  const baselinePath = [
    [xAnchor, yAt(lastActual.nsa)] as [number, number],
    ...chartData.baseLine.map(
      (bp, i) => [xAt(chartData.hist.length + i), yAt(bp.nsa)] as [number, number]
    ),
  ]
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`
    )
    .join(" ");

  const lastFcstIdx = chartData.all.length - 1;
  const lastFcstX = xAt(lastFcstIdx);
  const endPt = chartData.fcst[chartData.fcst.length - 1];

  const xLabels = useMemo(() => {
    const out: { idx: number; x: number; label: string; isEnd: boolean }[] = [];
    let lastDrawnX = -Infinity;
    const n = chartData.all.length;
    const xPos = (i: number) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const endX = xPos(lastFcstIdx);
    chartData.all.forEach((p, i) => {
      const x = xPos(i);
      const isEnd = i === lastFcstIdx;
      const isQ1 = p.period.endsWith("Q1");
      if (!isEnd && !isQ1) return;
      if (!isEnd && (x - lastDrawnX < 52 || endX - x < 48)) return;
      lastDrawnX = x;
      out.push({ idx: i, x, label: compactPeriod(p.period), isEnd });
    });
    return out;
  }, [chartData.all, lastFcstIdx, pad.left, plotW]);

  const activeHoverPt =
    hoveredIdx !== null && chartData.all[hoveredIdx]
      ? chartData.all[hoveredIdx]
      : chartData.all[chartData.all.length - 1];

  return (
    <section className="bg-[#F5F2EA] text-[#171717] pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        {/* Editorial Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#171717]/12">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
              FORECASTS · STATS SA QLFS · SARB · BER · SARIMA ENGINE
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#171717] mb-4">
              South Africa Labour Market Outlook
            </h1>
            <p className="text-sm sm:text-base text-[#6E6D66] max-w-2xl leading-relaxed">
              Multi-horizon projections anchored to Stats SA P0211 2026Q2 (
              <strong className="text-[#171717]">
                {off.base_nsa.toFixed(1)}%
              </strong>{" "}
              unemployment ·{" "}
              <strong className="text-[#171717]">16.74M</strong> employed), with
              shock-controlled seasonal factors and Clean-CAPI conformal
              intervals.
            </p>
          </div>

          {/* Unboxed Underline Controls */}
          <div className="flex flex-wrap items-baseline gap-6 self-start lg:self-end">
            <label className="flex items-baseline gap-2 font-mono text-xs border-b border-[#171717]/25 pb-1">
              <span className="text-[10px] uppercase tracking-wider text-[#6E6D66]">
                Horizon
              </span>
              <select
                value={horizonQuarters}
                onChange={(e) => setHorizonQuarters(Number(e.target.value))}
                aria-label="Forecast Horizon"
                className="bg-transparent text-[#171717] font-medium focus:outline-none cursor-pointer"
              >
                {dashboard.horizon_options.map((opt) => (
                  <option key={opt.quarters} value={opt.quarters}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div
              className="flex gap-5"
              role="group"
              aria-label="2020 Pandemic Handling"
            >
              <button
                type="button"
                onClick={() => setExclude2020(true)}
                className={`pb-1 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                  exclude2020
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                Exclude 2020 Shock
              </button>
              <button
                type="button"
                onClick={() => setExclude2020(false)}
                className={`pb-1 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                  !exclude2020
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                Include 2020
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="font-mono text-xs uppercase tracking-wider text-[#6E6D66] pb-1 border-b border-transparent hover:text-[#171717] cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="font-mono text-xs uppercase tracking-wider text-[#5E7361] pb-1 border-b border-[#5E7361] hover:opacity-80 cursor-pointer"
            >
              Export CSV ↓
            </button>
          </div>
        </header>

        {/* Sub-Navigation: Macro Outlook vs Occupations, Salary & AI Risk */}
        <div
          className="flex flex-wrap gap-8 pt-6 pb-2 border-b border-[#171717]/12"
          role="tablist"
          aria-label="Forecast Views"
        >
          <button
            type="button"
            onClick={() => setActiveTab("macro")}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
              activeTab === "macro"
                ? "border-[#5E7361] text-[#171717] font-medium"
                : "border-transparent text-[#6E6D66] hover:text-[#171717]"
            }`}
          >
            01 · Macro Outlook (2026–2029)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("occupations")}
            className={`pb-2.5 text-xs font-mono uppercase tracking-wider cursor-pointer border-b-2 -mb-px transition-colors ${
              activeTab === "occupations"
                ? "border-[#5E7361] text-[#171717] font-medium"
                : "border-transparent text-[#6E6D66] hover:text-[#171717]"
            }`}
          >
            02 · Occupations, Salary &amp; AI Risk (2016–2029)
          </button>
        </div>

        {activeTab === "occupations" ? (
          <OccupationForecastPanel
            exclude2020={exclude2020}
            horizonQuarters={horizonQuarters}
            pathMode={pathMode}
            modelChoice={modelChoice}
            macroInputs={inputs}
          />
        ) : (
          <>
        {/* Plain-English Summary Strip */}
        <div
          className="py-6 border-b border-[#171717]/12 flex flex-col md:flex-row md:items-baseline justify-between gap-4"
          aria-live="polite"
        >
          <p className="text-sm sm:text-base leading-relaxed text-[#262624] max-w-4xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7361] mr-3">
              [{modelTag}]
            </span>
            Unemployment is projected to move from{" "}
            <strong>{off.base_nsa.toFixed(1)}%</strong> (
            {humanPeriod(off.base_period)}) to{" "}
            <strong>{q3.pred_nsa.toFixed(1)}%</strong> in{" "}
            <strong>{humanPeriod(q3.period)}</strong>
            {yr2027 ? (
              <>
                , average{" "}
                <strong>{yr2027.avg_official_rate_nsa.toFixed(1)}%</strong>{" "}
                across <strong>2027</strong>, and sit near{" "}
                <strong>{endOff.pred_nsa.toFixed(1)}%</strong> by{" "}
                <strong>{humanPeriod(endOff.period)}</strong> (80% range:{" "}
                {endOff.pi80[0].toFixed(1)}%–{endOff.pi80[1].toFixed(1)}%).{" "}
              </>
            ) : (
              <>
                {" "}
                and <strong>{endOff.pred_nsa.toFixed(1)}%</strong> in{" "}
                <strong>{humanPeriod(endOff.period)}</strong>.{" "}
              </>
            )}
            Employment is projected at{" "}
            <strong>{formatMillions(focusEmp.pred_nsa)}</strong> by{" "}
            <strong>{humanPeriod(focusEmp.period)}</strong> (
            <strong>
              {focusEmp.jobs_vs_base_nsa_k >= 0
                ? `+${Math.round(focusEmp.jobs_vs_base_nsa_k).toLocaleString("en-US")}k`
                : `${Math.round(focusEmp.jobs_vs_base_nsa_k).toLocaleString("en-US")}k`}
            </strong>{" "}
            jobs vs Q2 2026).
            {simulation.model_choice === "sarimax" &&
              Math.abs(empDiffVsSarima) >= 5 && (
                <em className="text-[#5E7361]">
                  {" "}
                  Scenario impact:{" "}
                  {empDiffVsSarima > 0
                    ? `+${empDiffVsSarima.toLocaleString("en-US")}k more`
                    : `${Math.abs(empDiffVsSarima).toLocaleString("en-US")}k fewer`}{" "}
                  jobs by {humanPeriod(endOff.period)} vs pure SARIMA.
                </em>
              )}
          </p>
          <span
            className={`font-mono text-xs shrink-0 ${
              netChange <= -0.25
                ? "text-[#5E7361]"
                : netChange >= 0.25
                ? "text-[#9E6C57]"
                : "text-[#6E6D66]"
            }`}
          >
            {netChange <= -0.25
              ? `Trending Lower (${netChange.toFixed(1)} pp)`
              : netChange >= 0.25
              ? `Upward Pressure (+${netChange.toFixed(1)} pp)`
              : `Mostly Steady (${formatSigned(netChange, 1, " pp")})`}
          </span>
        </div>

        {/* Observatory Telemetry Strip */}
        <div className="py-12 border-b border-[#171717]/12 mb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0 lg:divide-x divide-[#171717]/12">
            <div className="lg:px-8 first:lg:pl-0 text-center lg:text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E7361] mb-2">
                NEXT QUARTER · Q3 2026
              </p>
              <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
                {q3.pred_nsa.toFixed(1)}%
              </div>
              <div className="w-8 h-[2px] bg-[#5E7361] mx-auto lg:mx-0 mb-2" />
              <p className="font-mono text-[11px] text-[#6E6D66]">
                <span
                  className={deltaToneClass(
                    q3.pred_nsa - off.base_nsa,
                    true
                  )}
                >
                  {formatSigned(q3.pred_nsa - off.base_nsa, 1, " pp vs Q2")}
                </span>{" "}
                · 80%: {q3.pi80[0].toFixed(1)}–{q3.pi80[1].toFixed(1)}%
              </p>
            </div>

            <div className="lg:px-8 text-center lg:text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E6D66] mb-2">
                END OF {focusOff.year} · {humanPeriod(focusOff.period)}
              </p>
              <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
                {focusOff.pred_nsa.toFixed(1)}%
              </div>
              <div className="w-8 h-[2px] bg-[#5E7361] mx-auto lg:mx-0 mb-2" />
              <p className="font-mono text-[11px] text-[#6E6D66]">
                <span
                  className={deltaToneClass(
                    focusOff.pred_nsa - off.base_nsa,
                    true
                  )}
                >
                  {formatSigned(focusOff.pred_nsa - off.base_nsa, 1, " pp vs Q2")}
                </span>
                {endOff.period !== focusOff.period
                  ? ` · End ${endOff.year}: ${endOff.pred_nsa.toFixed(1)}%`
                  : ` · 80%: ${focusOff.pi80[0].toFixed(1)}–${focusOff.pi80[1].toFixed(1)}%`}
              </p>
            </div>

            <div className="lg:px-8 text-center lg:text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E7361] mb-2">
                EMPLOYED · {humanPeriod(focusEmp.period)}
              </p>
              <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
                {formatMillions(focusEmp.pred_nsa)}
              </div>
              <div className="w-8 h-[2px] bg-[#5E7361] mx-auto lg:mx-0 mb-2" />
              <p className="font-mono text-[11px] text-[#6E6D66]">
                <span
                  className={deltaToneClass(
                    focusEmp.jobs_vs_base_nsa_k,
                    false
                  )}
                >
                  {formatSigned(focusEmp.jobs_vs_base_nsa_k, 0, "k jobs vs Q2")}
                </span>{" "}
                · Q3: {formatMillions(empQ3.pred_nsa)}
              </p>
            </div>

            <div className="lg:px-8 last:lg:pr-0 text-center lg:text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A7757] mb-2">
                ACCURACY · {simulation.model_choice.toUpperCase()}
              </p>
              <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
                ±{q3.oos_clean_rmse.toFixed(2)} pp
              </div>
              <div className="w-8 h-[2px] bg-[#B9A88C] mx-auto lg:mx-0 mb-2" />
              <p className="font-mono text-[11px] text-[#6E6D66]">
                Noise floor: ±
                {dashboard.survey_noise_floors.official_rate_pp.toFixed(2)} pp ·{" "}
                {yr2027
                  ? `2027 Avg: ${yr2027.avg_official_rate_nsa.toFixed(1)}%`
                  : `Q4 2026: ${off.production.q4.pred_nsa.toFixed(1)}%`}
              </p>
            </div>
          </div>
        </div>

        {/* Two-Column Editorial Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Scenario Controls */}
          <aside className="lg:col-span-4 space-y-7">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-3">
                FORECAST MODEL
              </p>
              <div className="flex gap-5 border-b border-[#171717]/12">
                {(
                  [
                    ["sarima", "SARIMA"],
                    ["sarimax", "SARIMAX (+Macro)"],
                    ["ensemble", "Ensemble"],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModelChoice(m)}
                    className={`pb-2 text-xs font-mono cursor-pointer border-b-2 -mb-px transition-colors ${
                      modelChoice === m
                        ? "border-[#5E7361] text-[#171717] font-medium"
                        : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-3">
                2027+ MACRO PATH
              </p>
              <div className="flex gap-5 border-b border-[#171717]/12">
                {(
                  [
                    ["mean_reverting", "Return to Average"],
                    ["sustained", "Hold Scenario"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPathMode(mode)}
                    className={`pb-2 text-xs font-mono cursor-pointer border-b-2 -mb-px transition-colors ${
                      pathMode === mode
                        ? "border-[#5E7361] text-[#171717] font-medium"
                        : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-2">
                SCENARIO PRESETS
              </p>
              <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
                {dashboard.presets.map((p) => {
                  const isActive = activePreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePreset(p.id)}
                      className={`w-full py-2.5 flex items-center justify-between text-left cursor-pointer transition-opacity ${
                        isActive ? "opacity-100" : "opacity-65 hover:opacity-100"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-serif text-base text-[#171717]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive ? "bg-[#5E7361]" : "bg-[#171717]/20"
                          }`}
                        />
                        {p.name}
                      </span>
                      <span className="font-mono text-[10px] text-[#5E7361]">
                        {isActive ? "Active" : "Apply →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66]">
                  MACRO SCENARIO INPUTS
                </p>
                <span
                  className="font-mono text-[10px] text-[#6E6D66]"
                  suppressHydrationWarning
                >
                  {simulation.latency_ms.toFixed(1)} ms
                </span>
              </div>

              {dashboard.sliders.map((s) => {
                const val = inputs[s.key];
                const modified = Math.abs(val - s.baseline) > 1e-6;
                const dec = s.step < 1 ? 2 : 0;
                return (
                  <div key={s.key} className="pt-2 border-t border-[#171717]/10">
                    <div className="flex justify-between font-mono text-[11px] mb-1">
                      <label
                        htmlFor={`slider-${s.key}`}
                        className={modified ? "text-[#171717] font-medium" : "text-[#6E6D66]"}
                      >
                        {s.label}
                      </label>
                      <span className={modified ? "text-[#5E7361] font-semibold" : "text-[#171717]"}>
                        {val.toFixed(dec)} {s.unit}
                      </span>
                    </div>
                    <input
                      id={`slider-${s.key}`}
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={s.step}
                      value={val}
                      onChange={(e) =>
                        handleSliderChange(s.key, Number(e.target.value))
                      }
                      className="w-full accent-[#5E7361] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-[#A4A39A] mt-0.5">
                      <span>{s.hint}</span>
                      <span>Base: {s.baseline}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#171717]/12 text-xs text-[#6E6D66] leading-relaxed">
              Moving any macro slider automatically switches from{" "}
              <strong className="text-[#171717]">SARIMA</strong> to{" "}
              <strong className="text-[#171717]">SARIMAX</strong>.{" "}
              <Link
                href="/evals"
                className="font-mono text-[11px] text-[#5E7361] hover:underline block mt-2"
              >
                Inspect Clean-CAPI model evaluations →
              </Link>
            </div>
          </aside>

          {/* Right Chart & Tables */}
          <div className="lg:col-span-8 space-y-12">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-5 border-b border-[#171717]/15">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E7361]">
                    {simulation.model_spec.official_rate} ·{" "}
                    {exclude2020 ? "EXCL. 2020 SHOCK" : "INCL. 2020 SHOCK"}
                  </span>
                  <h2 className="font-serif text-2xl text-[#171717] mt-0.5">
                    {isOff
                      ? "Official Unemployment Rate (%)"
                      : "Total Employment (Millions)"}
                  </h2>
                </div>

                <div className="flex gap-5" role="tablist">
                  <button
                    type="button"
                    onClick={() => {
                      setChartTarget("official_rate");
                      setHoveredIdx(null);
                    }}
                    className={`pb-1.5 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                      isOff
                        ? "border-[#5E7361] text-[#171717] font-medium"
                        : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    Unemployment Rate (%)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChartTarget("employed_k");
                      setHoveredIdx(null);
                    }}
                    className={`pb-1.5 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                      !isOff
                        ? "border-[#5E7361] text-[#171717] font-medium"
                        : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    People Employed
                  </button>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto overflow-visible"
                onMouseLeave={() => setHoveredIdx(null)}
                role="img"
                aria-label="South Africa labour market forecast fan chart"
              >
                {[0, 1, 2, 3, 4].map((t) => {
                  const v =
                    chartData.yMin +
                    ((chartData.yMax - chartData.yMin) * t) / 4;
                  const y = yAt(v);
                  const lbl = isOff
                    ? `${v.toFixed(1)}%`
                    : `${(v / 1000).toFixed(1)}M`;
                  return (
                    <g key={t}>
                      <line
                        x1={pad.left}
                        y1={y}
                        x2={W - pad.right}
                        y2={y}
                        stroke="#171717"
                        strokeOpacity="0.08"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={pad.left - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="font-mono text-[10px] fill-[#6E6D66]"
                      >
                        {lbl}
                      </text>
                    </g>
                  );
                })}

                {shockIndices.length > 0 && (
                  <g>
                    <rect
                      x={xAt(shockIndices[0]) - 5}
                      y={pad.top}
                      width={
                        xAt(shockIndices[shockIndices.length - 1]) -
                        xAt(shockIndices[0]) +
                        10
                      }
                      height={plotH}
                      fill="#B9A88C"
                      fillOpacity="0.16"
                    />
                    <text
                      x={
                        (xAt(shockIndices[0]) +
                          xAt(shockIndices[shockIndices.length - 1])) /
                        2
                      }
                      y={pad.top + 13}
                      textAnchor="middle"
                      className="font-mono text-[9px] fill-[#6E6D66]"
                    >
                      2020–21 Pandemic
                    </text>
                  </g>
                )}

                <line
                  x1={xAnchor}
                  y1={pad.top}
                  x2={xAnchor}
                  y2={pad.top + plotH}
                  stroke="#5E7361"
                  strokeOpacity="0.45"
                  strokeDasharray="4 4"
                />
                <text
                  x={xAnchor + 6}
                  y={pad.top + 13}
                  className="font-mono text-[10px] fill-[#5E7361]"
                >
                  Forecast →
                </text>

                <path
                  d={buildFanPath("pi95")}
                  fill="#89978A"
                  fillOpacity="0.16"
                />
                <path
                  d={buildFanPath("pi80")}
                  fill="#89978A"
                  fillOpacity="0.28"
                />

                <path
                  d={saPath}
                  fill="none"
                  stroke="#6E6D66"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                />

                {simulation.model_choice !== "sarima" && (
                  <path
                    d={baselinePath}
                    fill="none"
                    stroke="#B9A88C"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                )}

                <path
                  d={histPath}
                  fill="none"
                  stroke="#171717"
                  strokeWidth="2"
                />
                <path
                  d={fcstPath}
                  fill="none"
                  stroke="#5E7361"
                  strokeWidth="2.4"
                />

                {xLabels.map((lbl) => (
                  <text
                    key={lbl.idx}
                    x={lbl.x}
                    y={H - 12}
                    textAnchor="middle"
                    className={`font-mono text-[10px] ${
                      lbl.isEnd ? "fill-[#5E7361]" : "fill-[#6E6D66]"
                    }`}
                  >
                    {lbl.label}
                  </text>
                ))}

                {chartData.all.map((p, i) => {
                  const cx = xAt(i);
                  const cy = yAt(p.nsa);
                  return (
                    <g key={p.period}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={p.isFcst ? 3.2 : 2.1}
                        fill={p.isFcst ? "#5E7361" : "#F5F2EA"}
                        stroke={p.isFcst ? "#5E7361" : "#171717"}
                        strokeWidth="1.5"
                      />
                      <rect
                        x={cx - plotW / totalN / 2}
                        y={pad.top}
                        width={plotW / totalN}
                        height={plotH}
                        fill="transparent"
                        className="cursor-crosshair"
                        onMouseEnter={() => setHoveredIdx(i)}
                      />
                    </g>
                  );
                })}

                {hoveredIdx !== null && chartData.all[hoveredIdx] && (
                  <line
                    x1={xAt(hoveredIdx)}
                    y1={pad.top}
                    x2={xAt(hoveredIdx)}
                    y2={pad.top + plotH}
                    stroke="#5E7361"
                    strokeOpacity="0.45"
                  />
                )}

                <text
                  x={lastFcstX + 8}
                  y={yAt(endPt.nsa) + 4}
                  className="font-mono text-[11px] font-medium fill-[#5E7361]"
                >
                  {isOff ? `${endPt.nsa.toFixed(1)}%` : formatMillions(endPt.nsa)}
                </text>
              </svg>

              <div className="mt-4 pt-4 border-t border-[#171717]/10 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                <div className="flex flex-wrap gap-5">
                  <span className="text-[#171717]">
                    — {activeHoverPt.isFcst ? "Forecast" : "Actual"} (
                    {activeHoverPt.period}):{" "}
                    <strong>
                      {isOff
                        ? `${activeHoverPt.nsa.toFixed(2)}%`
                        : `${formatMillions(activeHoverPt.nsa)} (${Math.round(
                            activeHoverPt.nsa
                          ).toLocaleString("en-US")}k)`}
                    </strong>
                  </span>
                  <span className="text-[#6E6D66]">
                    -- Trend (SA):{" "}
                    <strong>
                      {isOff
                        ? `${activeHoverPt.sa.toFixed(2)}%`
                        : formatMillions(activeHoverPt.sa)}
                    </strong>
                  </span>
                  {simulation.model_choice !== "sarima" && (
                    <span className="text-[#8A7757]">
                      ·· SARIMA Baseline
                    </span>
                  )}
                </div>

                {activeHoverPt.pi80 && activeHoverPt.pi95 ? (
                  <div className="flex gap-4 text-[#6E6D66]">
                    <span>
                      80% CI:{" "}
                      <strong className="text-[#5E7361]">
                        {isOff
                          ? `${activeHoverPt.pi80[0].toFixed(1)}–${activeHoverPt.pi80[1].toFixed(1)}%`
                          : `${formatMillions(activeHoverPt.pi80[0])}–${formatMillions(activeHoverPt.pi80[1])}`}
                      </strong>
                    </span>
                    <span>
                      95% CI:{" "}
                      <strong className="text-[#171717]">
                        {isOff
                          ? `${activeHoverPt.pi95[0].toFixed(1)}–${activeHoverPt.pi95[1].toFixed(1)}%`
                          : `${formatMillions(activeHoverPt.pi95[0])}–${formatMillions(activeHoverPt.pi95[1])}`}
                      </strong>
                    </span>
                  </div>
                ) : (
                  <span className="text-[#6E6D66]">
                    Shaded fans: 80% &amp; 95% Clean-CAPI conformal bands
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 mb-4 border-b border-[#171717]/15">
                <div className="flex gap-6" role="tablist">
                  {(
                    [
                      ["quarterly", "Quarter-by-Quarter"],
                      ["annual", "Year-by-Year Summary"],
                      ["models", "Compare Models"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTableView(key)}
                      className={`pb-1.5 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                        tableView === key
                          ? "border-[#5E7361] text-[#171717] font-medium"
                          : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-[#6E6D66]">
                  Active:{" "}
                  <strong className="text-[#171717]">
                    {simulation.model_spec.official_rate}
                  </strong>
                </span>
              </div>

              <div className="overflow-x-auto">
                {tableView === "quarterly" && (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                        <th className="py-2.5 pr-3">Quarter</th>
                        <th className="py-2.5 px-3 text-right">Forecast Rate</th>
                        <th className="py-2.5 px-3 text-right">Trend (SA)</th>
                        <th className="py-2.5 px-3 text-right">80% Range</th>
                        <th className="py-2.5 px-3 text-right">95% Range</th>
                        <th className="py-2.5 px-3 text-right">Employed</th>
                        <th className="py-2.5 pl-3 text-right">Jobs vs Q2 2026</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {simulation.official_rate.series.map((pt, idx) => {
                        const emp = simulation.employed_k.series[idx];
                        const prevNsa =
                          idx === 0
                            ? simulation.official_rate.base_nsa
                            : simulation.official_rate.series[idx - 1].pred_nsa;
                        const qoq = pt.pred_nsa - prevNsa;
                        const isHighlight =
                          pt.period.endsWith("Q4") && pt.year >= 2027;
                        return (
                          <tr
                            key={pt.period}
                            className={
                              isHighlight ? "bg-[#5E7361]/[0.06]" : undefined
                            }
                          >
                            <td className="py-2.5 pr-3 font-medium text-[#171717]">
                              {humanPeriod(pt.period)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono">
                              <strong>{pt.pred_nsa.toFixed(2)}%</strong>{" "}
                              <span
                                className={`ml-1 text-[10px] ${deltaToneClass(
                                  qoq,
                                  true
                                )}`}
                              >
                                ({formatSigned(qoq, 2)})
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                              {pt.pred_sa.toFixed(2)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                              {pt.pi80[0].toFixed(1)}–{pt.pi80[1].toFixed(1)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                              {pt.pi95[0].toFixed(1)}–{pt.pi95[1].toFixed(1)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono">
                              {formatMillions(emp.pred_nsa)}{" "}
                              <span className="text-[#6E6D66]">
                                ({Math.round(emp.pred_nsa).toLocaleString("en-US")}k)
                              </span>
                            </td>
                            <td className="py-2.5 pl-3 text-right font-mono">
                              {formatSigned(emp.jobs_vs_base_nsa_k, 0, "k")}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {tableView === "annual" && (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                        <th className="py-2.5 pr-3">Year</th>
                        <th className="py-2.5 px-3 text-right">Full-Year Avg</th>
                        <th className="py-2.5 px-3 text-right">Year-End Rate</th>
                        <th className="py-2.5 px-3 text-right">
                          Year-End 80% Range
                        </th>
                        <th className="py-2.5 px-3 text-right">
                          Year-End Employed
                        </th>
                        <th className="py-2.5 pl-3 text-right">
                          Jobs vs Q2 2026
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {simulation.annual_summary.map((yr) => (
                        <tr
                          key={yr.year}
                          className={
                            yr.year === 2027 ? "bg-[#5E7361]/[0.06]" : undefined
                          }
                        >
                          <td className="py-2.5 pr-3 font-medium">
                            {yr.year}{" "}
                            <span className="font-mono text-[#6E6D66]">
                              ({yr.quarters_covered}Q)
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            {yr.avg_official_rate_nsa.toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            <strong>{yr.end_official_rate_nsa.toFixed(2)}%</strong>{" "}
                            <span className="text-[#6E6D66]">
                              ({compactPeriod(yr.end_period)})
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                            {yr.end_pi80[0].toFixed(1)}–{yr.end_pi80[1].toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            {formatMillions(yr.end_employed_k_nsa)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-mono">
                            {formatSigned(yr.end_jobs_vs_2026q2_k, 0, "k")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {tableView === "models" && (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                        <th className="py-2.5 pr-3">Model</th>
                        <th className="py-2.5 px-3 text-right">Q3 2026</th>
                        <th className="py-2.5 px-3 text-right">
                          {humanPeriod(endOff.period)}
                        </th>
                        <th className="py-2.5 px-3 text-right">Q3 80% Range</th>
                        <th className="py-2.5 px-3 text-right">
                          Clean-CAPI RMSE
                        </th>
                        <th className="py-2.5 pl-3 text-right">Q3 vs SARIMA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {simulation.official_rate.models.map((m) => {
                        const baseSarima = baselineSlice.models[0];
                        const delta = m.q3.pred_nsa - baseSarima.q3.pred_nsa;
                        const deltaTxt =
                          Math.abs(delta) < 0.005
                            ? "0.00 pp"
                            : formatSigned(delta, 2, " pp");
                        return (
                          <tr
                            key={m.model_id}
                            className={
                              m.model_id === "SARIMA"
                                ? "bg-[#5E7361]/[0.06]"
                                : undefined
                            }
                          >
                            <td className="py-2.5 pr-3 font-medium">
                              {m.model_label}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold">
                              {m.q3.pred_nsa.toFixed(2)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold">
                              {m.end.pred_nsa.toFixed(2)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                              {m.q3.pi80[0].toFixed(1)}–{m.q3.pi80[1].toFixed(1)}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono">
                              ±{m.oos_clean_rmse.toFixed(2)} pp
                            </td>
                            <td className="py-2.5 pl-3 text-right font-mono text-[#6E6D66]">
                              {deltaTxt}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
}
