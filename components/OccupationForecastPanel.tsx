"use client";

import React, { useMemo, useState } from "react";
import {
  getOccupationEngine,
  type MajorOccupationForecast,
  type SpecificOccupationForecast,
} from "@/lib/occupation-engine";
import type { MacroInputs, ModelChoice, PathMode } from "@/lib/forecast-engine";

function humanPeriod(period: string): string {
  return `${period.slice(4)} ${period.slice(0, 4)}`;
}

function compactPeriod(period: string): string {
  return `${period.slice(4)}:${period.slice(2, 4)}`;
}

function formatMillions(kVal: number): string {
  return `${(kVal / 1000).toFixed(2)}M`;
}

function formatSigned(val: number, decimals = 1, suffix = ""): string {
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(decimals)}${suffix}`;
}

function formatZar(n: number): string {
  return `R${Math.round(n).toLocaleString("en-US")}`;
}

function aiToneClass(mode: string): string {
  if (mode === "Automation Risk") return "text-[#9E6C57]";
  if (mode === "Augmentation") return "text-[#4D647A]";
  if (mode === "Selective / Mixed") return "text-[#8A7757]";
  return "text-[#5E7361]";
}

function aiBarFill(mode: string): string {
  if (mode === "Automation Risk") return "bg-[#9E6C57]";
  if (mode === "Augmentation") return "bg-[#667C9A]";
  if (mode === "Selective / Mixed") return "bg-[#B9A88C]";
  return "bg-[#5E7361]";
}

export function OccupationForecastPanel({
  exclude2020,
  horizonQuarters,
  pathMode,
  modelChoice,
  macroInputs,
}: {
  exclude2020: boolean;
  horizonQuarters: number;
  pathMode: PathMode;
  modelChoice: ModelChoice;
  macroInputs: MacroInputs;
}) {
  const engine = useMemo(() => getOccupationEngine(), []);

  const occData = useMemo(
    () =>
      engine.simulateOccupations({
        exclude2020,
        horizonQuarters,
        pathMode,
        macroInputs: modelChoice === "sarimax" ? macroInputs : null,
      }),
    [engine, exclude2020, horizonQuarters, macroInputs, modelChoice, pathMode]
  );

  const [level, setLevel] = useState<"major" | "specific">("major");
  const [selectedId, setSelectedId] = useState<string>("4");
  const [aiFilter, setAiFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const selected = useMemo<
    | { kind: "major"; item: MajorOccupationForecast }
    | { kind: "specific"; item: SpecificOccupationForecast }
  >(() => {
    const majorMatch = occData.major_occupations.find(
      (m) => m.occup_code === selectedId
    );
    if (majorMatch) return { kind: "major", item: majorMatch };
    const subMatch = occData.specific_occupations.find(
      (s) => (s.sasco4_code || s.sub_slug) === selectedId
    );
    if (subMatch) return { kind: "specific", item: subMatch };
    return { kind: "major", item: occData.major_occupations[0] };
  }, [occData.major_occupations, occData.specific_occupations, selectedId]);

  const sortedByAi = useMemo(
    () =>
      occData.major_occupations
        .slice()
        .sort((a, b) => b.ai.ilo_exposure_pct - a.ai.ilo_exposure_pct),
    [occData.major_occupations]
  );

  const nonTinyMajors = occData.major_occupations.filter(
    (m) => m.current_employed_k >= 200
  );
  const fastest =
    nonTinyMajors
      .slice()
      .sort((a, b) => b.fcst_growth_pct - a.fcst_growth_pct)[0] ||
    occData.major_occupations[0];
  const highestPaid = occData.major_occupations
    .slice()
    .sort((a, b) => b.salary.current_zar - a.salary.current_zar)[0];

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list =
      level === "major"
        ? occData.major_occupations
        : occData.specific_occupations;
    return list.filter((item) => {
      if (aiFilter !== "all" && item.ai.mode !== aiFilter) return false;
      if (q) {
        const text =
          "occup_name" in item
            ? `${item.occup_name} ${item.occup_short}`.toLowerCase()
            : `${item.sasco4_code} ${item.title} ${item.major_short}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [
    aiFilter,
    level,
    occData.major_occupations,
    occData.specific_occupations,
    search,
  ]);

  // SVG chart data for selected occupation
  const item = selected.item;
  const allPts = useMemo(() => {
    return [
      ...item.history.map((p) => ({
        period: p.period,
        employed_k: p.employed_k,
        pi80: undefined as [number, number] | undefined,
        pi95: undefined as [number, number] | undefined,
        isFcst: false as const,
      })),
      ...item.forecast.map((p) => ({
        period: p.period,
        employed_k: p.pred_nsa_k,
        pi80: p.pi80,
        pi95: p.pi95,
        isFcst: true as const,
      })),
    ];
  }, [item.forecast, item.history]);

  const W = 680;
  const H = 280;
  const pad = { top: 22, right: 56, bottom: 36, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals: number[] = [];
  allPts.forEach((p) => {
    vals.push(p.employed_k);
    if (p.pi95) vals.push(p.pi95[0], p.pi95[1]);
  });
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(10, maxV - minV);
  const yMin = Math.max(0, minV - span * 0.1);
  const yMax = maxV + span * 0.1;

  const xAt = (idx: number) =>
    pad.left + (idx / Math.max(1, allPts.length - 1)) * plotW;
  const yAt = (val: number) =>
    pad.top + ((yMax - val) / Math.max(1, yMax - yMin)) * plotH;

  const anchorIdx = item.history.length - 1;
  const xAnchor = xAt(anchorIdx);
  const lastActual = item.history[anchorIdx];

  const buildBand = (key: "pi80" | "pi95") => {
    if (!item.forecast[0]?.[key]) return "";
    const topPts: [number, number][] = [[xAnchor, yAt(lastActual.employed_k)]];
    const botPts: [number, number][] = [[xAnchor, yAt(lastActual.employed_k)]];
    item.forecast.forEach((fp, i) => {
      const band = fp[key];
      if (!band) return;
      const x = xAt(item.history.length + i);
      topPts.push([x, yAt(band[1])]);
      botPts.unshift([x, yAt(band[0])]);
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

  const histPath = item.history
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.employed_k).toFixed(1)}`
    )
    .join(" ");

  const fcstPath = [
    [xAnchor, yAt(lastActual.employed_k)] as [number, number],
    ...item.forecast.map(
      (fp, i) =>
        [xAt(item.history.length + i), yAt(fp.pred_nsa_k)] as [number, number]
    ),
  ]
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`
    )
    .join(" ");

  const lastX = xAt(allPts.length - 1);
  const endPt = item.forecast[item.forecast.length - 1];

  const xLabels = useMemo(() => {
    const out: { idx: number; x: number; label: string; isEnd: boolean }[] = [];
    let lastDrawnX = -Infinity;
    const n = allPts.length;
    const xPos = (i: number) => pad.left + (i / Math.max(1, n - 1)) * plotW;
    const endX = xPos(n - 1);
    allPts.forEach((p, i) => {
      const x = xPos(i);
      const isEnd = i === n - 1;
      if (!isEnd && !p.period.endsWith("Q1")) return;
      if (!isEnd && (x - lastDrawnX < 52 || endX - x < 46)) return;
      lastDrawnX = x;
      out.push({ idx: i, x, label: compactPeriod(p.period), isEnd });
    });
    return out;
  }, [allPts, pad.left, plotW]);

  const activeHover =
    hoveredIdx !== null && allPts[hoveredIdx]
      ? allPts[hoveredIdx]
      : allPts[allPts.length - 1];

  const sal = item.salary;
  const extraMeta =
    selected.kind === "major"
      ? `${selected.item.formal_share_pct}% Formal · ${selected.item.bargaining_share_pct}% Union/Council`
      : `${selected.item.formal_share_pct}% Formal · ${selected.item.tertiary_share_pct}% Tertiary`;

  return (
    <div className="space-y-12">
      {/* Methodology Summary Strip */}
      <div className="py-6 border-b border-[#171717]/12 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
        <p className="text-sm sm:text-base leading-relaxed text-[#262624] max-w-4xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E7361] mr-3">
            [QLFS + AI]
          </span>
          Built from 43 quarterly Stats SA QLFS microdata files (Q1 2016–Q3
          2026). Demand forecasts use occupation-level{" "}
          <strong>SARIMA(1,1,0)(1,0,0)[4]</strong>
          {modelChoice === "sarimax" ? " + macro elasticity shocks" : ""}; AI
          impact uses <strong>ILO Working Paper 140</strong> task exposure;
          monthly salaries anchor to Stats SA LMDSA medians projected via CPI
          and QLFS bargaining/formal shares.
        </p>
        <span className="font-mono text-xs text-[#6E6D66] shrink-0">
          Base: {humanPeriod(occData.base_period)} (
          {formatMillions(occData.total_employed_q3_k)})
        </span>
      </div>

      {/* 4-Column Observatory Telemetry Strip */}
      <div className="pb-12 border-b border-[#171717]/12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0 lg:divide-x divide-[#171717]/12">
          <div className="lg:px-8 first:lg:pl-0 text-center lg:text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9E6C57] mb-2">
              HIGH AI AUTOMATION RISK · CLERKS (54%)
            </p>
            <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
              {formatMillions(occData.ai_summary.high_automation_risk_k)}
            </div>
            <div className="w-8 h-[2px] bg-[#9E6C57] mx-auto lg:mx-0 mb-2" />
            <p className="font-mono text-[11px] text-[#6E6D66]">
              {occData.ai_summary.high_automation_share_pct}% of jobs · Cashiers,
              Receptionists, Clerks
            </p>
          </div>

          <div className="lg:px-8 text-center lg:text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#4D647A] mb-2">
              AI AUGMENTATION · MGR / PROF / TECH
            </p>
            <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
              {formatMillions(occData.ai_summary.augmentation_k)}
            </div>
            <div className="w-8 h-[2px] bg-[#667C9A] mx-auto lg:mx-0 mb-2" />
            <p className="font-mono text-[11px] text-[#6E6D66]">
              {occData.ai_summary.augmentation_share_pct}% of jobs · Co-pilot
              productivity boost
            </p>
          </div>

          <div className="lg:px-8 text-center lg:text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E7361] mb-2">
              PHYSICALLY INSULATED · LOW GENAI RISK
            </p>
            <div className="font-serif text-4xl text-[#171717] tracking-tight mb-2">
              {formatMillions(occData.ai_summary.insulated_k)}
            </div>
            <div className="w-8 h-[2px] bg-[#5E7361] mx-auto lg:mx-0 mb-2" />
            <p className="font-mono text-[11px] text-[#6E6D66]">
              {occData.ai_summary.insulated_share_pct}% of jobs · Trades,
              Operators, Elementary (5–11%)
            </p>
          </div>

          <div className="lg:px-8 last:lg:pr-0 text-center lg:text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A7757] mb-2">
              TOP GROWING · THROUGH {humanPeriod(occData.end_period)}
            </p>
            <div className="font-serif text-3xl text-[#171717] tracking-tight mb-2">
              {fastest.occup_short} ({formatSigned(fastest.fcst_growth_pct, 1, "%")})
            </div>
            <div className="w-8 h-[2px] bg-[#B9A88C] mx-auto lg:mx-0 mb-2" />
            <p className="font-mono text-[11px] text-[#6E6D66]">
              Highest pay: {highestPaid.occup_short} (
              {formatZar(highestPaid.salary.current_zar)} →{" "}
              {formatZar(highestPaid.salary.end_nominal_zar)})
            </p>
          </div>
        </div>
      </div>

      {/* Selected Occupation Demand Chart (7) + AI Exposure Ranking (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-5 border-b border-[#171717]/15">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E7361]">
                {item.ai.ilo_exposure_pct}% AI EXPOSURE · {item.ai.mode}
              </span>
              <h2 className="font-serif text-2xl text-[#171717] mt-0.5">
                {selected.kind === "major"
                  ? selected.item.occup_name
                  : selected.item.title}{" "}
                — Demand &amp; Salary
              </h2>
              <p className="text-xs text-[#6E6D66] mt-1">
                {selected.kind === "major"
                  ? selected.item.ai.note
                  : `${selected.item.major_short} (SASCO ${selected.item.sasco4_code || "—"}) · ${selected.item.ai.tier} AI Exposure (${selected.item.ai.mode})`}
              </p>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto overflow-visible"
            onMouseLeave={() => setHoveredIdx(null)}
            role="img"
            aria-label="Occupation demand forecast chart"
          >
            {[0, 1, 2, 3, 4].map((t) => {
              const v = yMin + ((yMax - yMin) * t) / 4;
              const y = yAt(v);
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
                    {Math.round(v).toLocaleString("en-US")}k
                  </text>
                </g>
              );
            })}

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

            {item.forecast[0]?.pi95 && (
              <path
                d={buildBand("pi95")}
                fill="#89978A"
                fillOpacity="0.16"
              />
            )}
            {item.forecast[0]?.pi80 && (
              <path
                d={buildBand("pi80")}
                fill="#89978A"
                fillOpacity="0.28"
              />
            )}

            <path d={histPath} fill="none" stroke="#171717" strokeWidth="2" />
            <path d={fcstPath} fill="none" stroke="#5E7361" strokeWidth="2.4" />

            {xLabels.map((lbl) => (
              <text
                key={lbl.idx}
                x={lbl.x}
                y={H - 10}
                textAnchor="middle"
                className={`font-mono text-[10px] ${
                  lbl.isEnd ? "fill-[#5E7361]" : "fill-[#6E6D66]"
                }`}
              >
                {lbl.label}
              </text>
            ))}

            {allPts.map((p, i) => {
              const cx = xAt(i);
              const cy = yAt(p.employed_k);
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
                    x={cx - plotW / allPts.length / 2}
                    y={pad.top}
                    width={plotW / allPts.length}
                    height={plotH}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoveredIdx(i)}
                  />
                </g>
              );
            })}

            {hoveredIdx !== null && allPts[hoveredIdx] && (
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
              x={lastX + 8}
              y={yAt(endPt.pred_nsa_k) + 4}
              className="font-mono text-[11px] font-medium fill-[#5E7361]"
            >
              {Math.round(endPt.pred_nsa_k).toLocaleString("en-US")}k
            </text>
          </svg>

          {/* Live Hover Readout + 4-Column Detail Stats */}
          <div className="mt-3 pt-3 border-t border-[#171717]/10 flex flex-wrap justify-between gap-3 font-mono text-xs">
            <span>
              {activeHover.isFcst ? "Forecast" : "Actual"} (
              {humanPeriod(activeHover.period)}):{" "}
              <strong className="text-[#5E7361]">
                {Math.round(activeHover.employed_k).toLocaleString("en-US")}k
              </strong>
            </span>
            {activeHover.pi80 && (
              <span className="text-[#6E6D66]">
                80% CI: {Math.round(activeHover.pi80[0]).toLocaleString("en-US")}k–
                {Math.round(activeHover.pi80[1]).toLocaleString("en-US")}k
              </span>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-[#171717]/12 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Q3 2026 Employed
              </span>
              <strong className="font-serif text-xl text-[#171717]">
                {Math.round(item.current_employed_k).toLocaleString("en-US")}k
              </strong>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                {humanPeriod(item.end_period)} Forecast
              </span>
              <strong className="font-serif text-xl text-[#171717]">
                {Math.round(item.end_employed_k).toLocaleString("en-US")}k{" "}
                <span className="font-mono text-[11px] text-[#5E7361]">
                  ({formatSigned(item.fcst_growth_pct, 1, "%")})
                </span>
              </strong>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Est. Monthly Salary
              </span>
              <strong className="font-mono text-sm text-[#171717]">
                {formatZar(sal.current_zar)} → {formatZar(sal.end_nominal_zar)}
              </strong>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Job Structure
              </span>
              <strong className="font-mono text-xs text-[#6E6D66]">
                {extraMeta}
              </strong>
            </div>
          </div>
        </div>

        {/* AI Exposure Bar Ranking */}
        <div className="lg:col-span-5">
          <div className="pb-4 mb-4 border-b border-[#171717]/15">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E6D66]">
              ILO WORKING PAPER 140 · SASCO MAPPING
            </span>
            <h2 className="font-serif text-2xl text-[#171717] mt-0.5">
              Which Occupations Are Affected by AI?
            </h2>
          </div>

          <div className="divide-y divide-[#171717]/10 border-b border-[#171717]/12">
            {sortedByAi.map((m) => {
              const active = selectedId === m.occup_code;
              return (
                <button
                  key={m.occup_code}
                  type="button"
                  onClick={() => {
                    setSelectedId(m.occup_code);
                    setHoveredIdx(null);
                  }}
                  className={`w-full py-3 text-left cursor-pointer transition-opacity ${
                    active ? "opacity-100" : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                    <span className="text-[#171717]">
                      <strong className="font-medium">{m.occup_short}</strong>{" "}
                      <span className="font-mono text-[11px] text-[#6E6D66]">
                        · {Math.round(m.current_employed_k).toLocaleString("en-US")}k ·{" "}
                        {formatZar(m.salary.current_zar)}/mo
                      </span>
                    </span>
                    <span className={`font-mono text-[11px] ${aiToneClass(m.ai.mode)}`}>
                      {m.ai.ilo_exposure_pct}% · {m.ai.mode}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#171717]/10 overflow-hidden">
                    <div
                      className={`h-full ${aiBarFill(m.ai.mode)}`}
                      style={{ width: `${m.ai.ilo_exposure_pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Occupation Explorer Table */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-4 border-b border-[#171717]/15">
          <div>
            <h2 className="font-serif text-2xl text-[#171717]">
              Occupation Demand, Salary &amp; AI Impact Explorer
            </h2>
            <p className="text-xs text-[#6E6D66] mt-0.5">
              Click any row to inspect its 2019–{endPt.year} quarterly trajectory above.
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-6">
            <div className="flex gap-5" role="tablist">
              <button
                type="button"
                onClick={() => {
                  setLevel("major");
                  setSelectedId("4");
                  setHoveredIdx(null);
                }}
                className={`pb-1 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                  level === "major"
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                10 Major Groups
              </button>
              <button
                type="button"
                onClick={() => {
                  setLevel("specific");
                  setSelectedId("4222");
                  setHoveredIdx(null);
                }}
                className={`pb-1 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                  level === "specific"
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                Top 40 Specific Roles
              </button>
            </div>

            <select
              value={aiFilter}
              onChange={(e) => setAiFilter(e.target.value)}
              aria-label="Filter by AI Impact"
              className="bg-transparent border-b border-[#171717]/25 pb-1 font-mono text-xs text-[#171717] focus:outline-none cursor-pointer"
            >
              <option value="all">All AI Impact Tiers</option>
              <option value="Automation Risk">Automation Risk (Highest)</option>
              <option value="Augmentation">AI Augmentation</option>
              <option value="Selective / Mixed">Selective / Mixed</option>
              <option value="Physically Insulated">
                Physically Insulated (Low)
              </option>
            </select>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role (e.g. teacher, clerk)..."
              aria-label="Search occupations"
              className="bg-transparent border-b border-[#171717]/25 pb-1 font-mono text-xs text-[#171717] placeholder:text-[#A4A39A] focus:outline-none focus:border-[#5E7361] w-56"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs border-b border-[#171717]/12">
            <thead>
              <tr className="border-b border-[#171717]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
                <th className="py-2.5 pr-3">
                  {level === "major"
                    ? "Major Occupation Group"
                    : "Specific Role (SASCO-4)"}
                </th>
                <th className="py-2.5 px-3 text-right">Q3 2026 Jobs</th>
                <th className="py-2.5 px-3 text-right">
                  {humanPeriod(occData.end_period)} Forecast
                </th>
                <th className="py-2.5 px-3 text-right">
                  Est. Salary (Now → End)
                </th>
                <th className="py-2.5 px-3 text-right">
                  {level === "major"
                    ? "Formal / Union / PAYE"
                    : "Formal / Tertiary"}
                </th>
                <th className="py-2.5 pl-3 text-right">
                  AI Exposure &amp; Impact
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/10">
              {filteredRows.map((row) => {
                const isRowMajor = "occup_code" in row;
                const rowId = isRowMajor
                  ? row.occup_code
                  : row.sasco4_code || row.sub_slug;
                const active = rowId === selectedId;
                return (
                  <tr
                    key={rowId}
                    onClick={() => {
                      setSelectedId(rowId);
                      setHoveredIdx(null);
                    }}
                    className={`cursor-pointer transition-colors hover:bg-[#171717]/[0.03] ${
                      active ? "bg-[#5E7361]/[0.07]" : ""
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      {isRowMajor ? (
                        <>
                          <strong className="text-[#171717]">
                            {row.occup_name}
                          </strong>{" "}
                          <span className="font-mono text-[#6E6D66]">
                            ({row.emp_share_pct}% share)
                          </span>
                        </>
                      ) : (
                        <>
                          <strong className="text-[#171717]">{row.title}</strong>{" "}
                          <span className="font-mono text-[#6E6D66]">
                            ({row.sasco4_code} · {row.major_short})
                          </span>
                        </>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {Math.round(row.current_employed_k).toLocaleString("en-US")}k
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      <strong>
                        {Math.round(row.end_employed_k).toLocaleString("en-US")}k
                      </strong>{" "}
                      <span
                        className={
                          row.fcst_growth_pct >= 0
                            ? "text-[#5E7361]"
                            : "text-[#9E6C57]"
                        }
                      >
                        ({formatSigned(row.fcst_growth_pct, 1, "%")})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {formatZar(row.salary.current_zar)} →{" "}
                      <strong>{formatZar(row.salary.end_nominal_zar)}</strong>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#6E6D66]">
                      {isRowMajor
                        ? `${row.formal_share_pct}% / ${row.bargaining_share_pct}% / ${row.paye_tax_share_pct}%`
                        : `${row.formal_share_pct}% / ${row.tertiary_share_pct}%`}
                    </td>
                    <td
                      className={`py-2.5 pl-3 text-right font-mono ${aiToneClass(
                        row.ai.mode
                      )}`}
                    >
                      {row.ai.ilo_exposure_pct}% · {row.ai.mode}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
