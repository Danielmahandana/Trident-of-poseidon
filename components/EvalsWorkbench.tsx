"use client";

import React, { useState } from "react";
import evalsData from "@/data/evals.json";

type ParetoPoint = {
  x: number;
  y: number;
  effort: string;
  note: string;
};

type ParetoSeries = {
  id: string;
  name: string;
  color: string;
  highlight: boolean;
  points: ParetoPoint[];
};

type LineSeries = {
  id: string;
  name: string;
  color: string;
  values: number[];
};

type BarMetric = {
  sector: string;
  current: number;
  baseline: number;
  delta: string;
};

export function EvalsWorkbench() {
  const suites = evalsData.suites;
  const [activeId, setActiveId] = useState(suites[0].id);
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});
  const [hoveredPoint, setHoveredPoint] = useState<{
    seriesName: string;
    color: string;
    x: number;
    y: number;
    effort?: string;
    note?: string;
    screenX: number;
    screenY: number;
  } | null>(null);

  const activeSuite = suites.find((s) => s.id === activeId) ?? suites[0];

  const toggleSeries = (id: string) => {
    setHiddenSeries((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="evals"
      className="relative bg-[#FAF8F4] text-[#111827] py-20 sm:py-28 border-t border-[#0A369D]/10"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#0A369D] mb-3">
              02 / EMPIRICAL BENCHMARKS
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-[#0D1B2A]">
              Live Evaluations &amp; Pareto Frontiers
            </h2>
          </div>
          <p className="text-sm text-[#4B5563] max-w-md leading-relaxed">
            Rendered directly from{" "}
            <code className="font-mono text-xs bg-[#EDE6D8] px-1.5 py-0.5 text-[#0A369D]">
              data/evals.json
            </code>
            . Drop in new checkpoints or held-out shock evaluations to update
            every figure automatically.
          </p>
        </div>

        {/* Thinking Machines inspired 2-column editorial layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky TOC */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B7280] mb-4">
              Evaluation Suites
            </p>
            {suites.map((suite) => {
              const isActive = suite.id === activeSuite.id;
              return (
                <button
                  key={suite.id}
                  onClick={() => {
                    setActiveId(suite.id);
                    setHoveredPoint(null);
                  }}
                  className={`w-full text-left py-2.5 px-3 rounded-sm transition-all duration-300 flex items-start gap-2.5 cursor-pointer ${
                    isActive
                      ? "bg-[#F2E9D8]/80 text-[#0D1B2A] font-medium"
                      : "text-[#6B7280] hover:text-[#0D1B2A] hover:bg-[#F2E9D8]/40"
                  }`}
                >
                  <span
                    className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-300 ${
                      isActive
                        ? "bg-[#0A369D] scale-110"
                        : "bg-transparent border border-[#9CA3AF]"
                    }`}
                  />
                  <span className="text-sm leading-snug">{suite.navTitle}</span>
                </button>
              );
            })}

            <div className="pt-6 mt-6 border-t border-[#0A369D]/10">
              <p className="font-mono text-[11px] text-[#6B7280] leading-relaxed">
                Scoring rule: Strict proper log-score on post-cutoff labour
                releases. Zero test-set leakage.
              </p>
            </div>
          </aside>

          {/* Right Chart Canvas — open editorial figure, no box */}
          <div className="lg:col-span-9 transition-all duration-500">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#0A369D]/15">
              <div>
                <span className="font-mono text-xs text-[#0A369D] uppercase tracking-wider">
                  {activeSuite.figureNumber}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-[#0D1B2A] mt-0.5">
                  {activeSuite.title}
                </h3>
              </div>

              {/* Series toggles for pareto / line charts */}
              {"series" in activeSuite && Array.isArray(activeSuite.series) && (
                <div className="flex flex-wrap gap-4">
                  {activeSuite.series.map((s) => {
                    const isHidden = !!hiddenSeries[s.id];
                    return (
                      <button
                        key={s.id}
                        onClick={() => toggleSeries(s.id)}
                        className={`inline-flex items-center gap-2 py-1 text-xs font-mono transition-all duration-200 cursor-pointer ${
                          isHidden
                            ? "text-[#9CA3AF] line-through"
                            : "text-[#111827] hover:text-[#0A369D]"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: isHidden ? "#D1D5DB" : s.color,
                          }}
                        />
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chart Renderer */}
            <div className="relative">
              {activeSuite.type === "pareto" && (
                <ParetoChart
                  suite={activeSuite as unknown as {
                    xLabel: string;
                    yLabel: string;
                    xDomain: [number, number];
                    yDomain: [number, number];
                    frontierPath: { x: number; y: number }[];
                    series: ParetoSeries[];
                  }}
                  hiddenSeries={hiddenSeries}
                  onHover={setHoveredPoint}
                />
              )}

              {activeSuite.type === "line" && (
                <HorizonLineChart
                  suite={activeSuite as unknown as {
                    xLabel: string;
                    yLabel: string;
                    xTicks: string[];
                    yDomain: [number, number];
                    series: LineSeries[];
                  }}
                  hiddenSeries={hiddenSeries}
                  onHover={setHoveredPoint}
                />
              )}

              {activeSuite.type === "bars" && (
                <SectorBarsChart
                  metrics={
                    (activeSuite as unknown as { metrics: BarMetric[] }).metrics
                  }
                />
              )}

              {/* Floating Hover Tooltip */}
              {hoveredPoint && (
                <div
                  className="pointer-events-none absolute z-20 bg-[#0D1B2A] text-[#FAF8F4] px-3.5 py-2.5 text-xs shadow-lg border border-white/10 max-w-[230px] transition-all duration-150"
                  style={{
                    left: `${Math.min(Math.max(hoveredPoint.screenX, 14), 70)}%`,
                    top: `${Math.max(hoveredPoint.screenY - 18, 4)}%`,
                  }}
                >
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#93C5FD] mb-1">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: hoveredPoint.color }}
                    />
                    <span>{hoveredPoint.seriesName}</span>
                  </div>
                  <div className="font-mono text-xs">
                    Score: <strong>{hoveredPoint.y}</strong>
                    {hoveredPoint.effort && (
                      <span className="ml-2 text-[#D1D5DB]">
                        [{hoveredPoint.effort}]
                      </span>
                    )}
                  </div>
                  {hoveredPoint.note && (
                    <p className="text-[11px] text-[#D1D5DB] mt-1 leading-snug">
                      {hoveredPoint.note}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Academic Figure Caption */}
            <p className="mt-6 pt-5 border-t border-[#F3F4F6] text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <strong className="text-[#0D1B2A] font-medium">
                {activeSuite.figureNumber}:
              </strong>{" "}
              {activeSuite.caption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ParetoChart({
  suite,
  hiddenSeries,
  onHover,
}: {
  suite: {
    xLabel: string;
    yLabel: string;
    xDomain: [number, number];
    yDomain: [number, number];
    frontierPath: { x: number; y: number }[];
    series: ParetoSeries[];
  };
  hiddenSeries: Record<string, boolean>;
  onHover: (
    pt: {
      seriesName: string;
      color: string;
      x: number;
      y: number;
      effort?: string;
      note?: string;
      screenX: number;
      screenY: number;
    } | null
  ) => void;
}) {
  const W = 720;
  const H = 370;
  const pad = { top: 28, right: 36, bottom: 48, left: 56 };

  const sx = (x: number) =>
    pad.left +
    ((x - suite.xDomain[0]) / (suite.xDomain[1] - suite.xDomain[0])) *
      (W - pad.left - pad.right);
  const sy = (y: number) =>
    H -
    pad.bottom -
    ((y - suite.yDomain[0]) / (suite.yDomain[1] - suite.yDomain[0])) *
      (H - pad.top - pad.bottom);

  const frontierPts = suite.frontierPath
    .map((p) => `${sx(p.x)},${sy(p.y)}`)
    .join(" ");

  const frontierArea = `${sx(suite.frontierPath[0].x)},${
    H - pad.bottom
  } ${frontierPts} ${sx(
    suite.frontierPath[suite.frontierPath.length - 1].x
  )},${H - pad.bottom}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto overflow-visible"
      onMouseLeave={() => onHover(null)}
    >
      {/* Subtle horizontal gridlines */}
      {[-1.2, -1.0, -0.8, -0.6, -0.4].map((tick) => (
        <g key={tick}>
          <line
            x1={pad.left}
            y1={sy(tick)}
            x2={W - pad.right}
            y2={sy(tick)}
            stroke="#E5E7EB"
            strokeDasharray="3 3"
          />
          <text
            x={pad.left - 10}
            y={sy(tick) + 4}
            textAnchor="end"
            className="fill-[#6B7280] font-mono text-[10px]"
          >
            {tick.toFixed(1)}
          </text>
        </g>
      ))}

      {/* Axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={H - pad.bottom}
        stroke="#9CA3AF"
        strokeWidth="1"
      />
      <line
        x1={pad.left}
        y1={H - pad.bottom}
        x2={W - pad.right}
        y2={H - pad.bottom}
        stroke="#9CA3AF"
        strokeWidth="1"
      />

      {/* Axis labels */}
      <text
        x={(pad.left + W - pad.right) / 2}
        y={H - 12}
        textAnchor="middle"
        className="fill-[#4B5563] font-mono text-[11px]"
      >
        {suite.xLabel}
      </text>
      <text
        x={16}
        y={(pad.top + H - pad.bottom) / 2}
        textAnchor="middle"
        transform={`rotate(-90, 16, ${(pad.top + H - pad.bottom) / 2})`}
        className="fill-[#4B5563] font-mono text-[11px]"
      >
        {suite.yLabel}
      </text>

      {/* Shaded Pareto Frontier */}
      {!hiddenSeries["poseidon-21"] && (
        <>
          <polygon points={frontierArea} fill="#0A369D" fillOpacity="0.06" />
          <polyline
            points={frontierPts}
            fill="none"
            stroke="#0A369D"
            strokeWidth="2.2"
          />
        </>
      )}

      {/* Model Series */}
      {suite.series.map((s) => {
        if (hiddenSeries[s.id]) return null;
        const linePts = s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ");
        return (
          <g key={s.id}>
            <polyline
              points={linePts}
              fill="none"
              stroke={s.color}
              strokeWidth={s.highlight ? 2.2 : 1.25}
              strokeDasharray={s.highlight ? undefined : "4 3"}
              strokeOpacity={s.highlight ? 1 : 0.7}
            />
            {s.points.map((pt, idx) => {
              const cx = sx(pt.x);
              const cy = sy(pt.y);
              return (
                <g
                  key={idx}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    onHover({
                      seriesName: s.name,
                      color: s.color,
                      x: pt.x,
                      y: pt.y,
                      effort: pt.effort,
                      note: pt.note,
                      screenX: (cx / W) * 100,
                      screenY: (cy / H) * 100,
                    })
                  }
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={s.highlight ? 5.5 : 4}
                    fill={s.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    className="transition-transform duration-200 hover:scale-125"
                  />
                  <text
                    x={cx + 8}
                    y={cy - 7}
                    className="fill-[#4B5563] font-mono text-[10px]"
                  >
                    {pt.effort}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function HorizonLineChart({
  suite,
  hiddenSeries,
  onHover,
}: {
  suite: {
    xLabel: string;
    yLabel: string;
    xTicks: string[];
    yDomain: [number, number];
    series: LineSeries[];
  };
  hiddenSeries: Record<string, boolean>;
  onHover: (
    pt: {
      seriesName: string;
      color: string;
      x: number;
      y: number;
      effort?: string;
      note?: string;
      screenX: number;
      screenY: number;
    } | null
  ) => void;
}) {
  const W = 720;
  const H = 350;
  const pad = { top: 24, right: 36, bottom: 48, left: 56 };

  const sx = (idx: number) =>
    pad.left +
    (idx / Math.max(suite.xTicks.length - 1, 1)) * (W - pad.left - pad.right);
  const sy = (val: number) =>
    H -
    pad.bottom -
    ((val - suite.yDomain[0]) / (suite.yDomain[1] - suite.yDomain[0])) *
      (H - pad.top - pad.bottom);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto overflow-visible"
      onMouseLeave={() => onHover(null)}
    >
      {[60, 70, 80, 90, 100].map((tick) => (
        <g key={tick}>
          <line
            x1={pad.left}
            y1={sy(tick)}
            x2={W - pad.right}
            y2={sy(tick)}
            stroke="#E5E7EB"
            strokeDasharray="3 3"
          />
          <text
            x={pad.left - 10}
            y={sy(tick) + 4}
            textAnchor="end"
            className="fill-[#6B7280] font-mono text-[10px]"
          >
            {tick}%
          </text>
        </g>
      ))}

      {suite.xTicks.map((label, i) => (
        <text
          key={label}
          x={sx(i)}
          y={H - pad.bottom + 20}
          textAnchor="middle"
          className="fill-[#4B5563] font-mono text-[11px]"
        >
          {label}
        </text>
      ))}

      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={H - pad.bottom}
        stroke="#9CA3AF"
      />
      <line
        x1={pad.left}
        y1={H - pad.bottom}
        x2={W - pad.right}
        y2={H - pad.bottom}
        stroke="#9CA3AF"
      />

      {suite.series.map((s) => {
        if (hiddenSeries[s.id]) return null;
        const pts = s.values.map((v, i) => `${sx(i)},${sy(v)}`).join(" ");
        return (
          <g key={s.id}>
            <polyline
              points={pts}
              fill="none"
              stroke={s.color}
              strokeWidth="2.2"
            />
            {s.values.map((v, i) => (
              <circle
                key={i}
                cx={sx(i)}
                cy={sy(v)}
                r="4.5"
                fill={s.color}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                className="cursor-pointer"
                onMouseEnter={() =>
                  onHover({
                    seriesName: s.name,
                    color: s.color,
                    x: i,
                    y: v,
                    effort: suite.xTicks[i],
                    note: `Calibration accuracy at ${suite.xTicks[i]} horizon`,
                    screenX: (sx(i) / W) * 100,
                    screenY: (sy(v) / H) * 100,
                  })
                }
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function SectorBarsChart({ metrics }: { metrics: BarMetric[] }) {
  return (
    <div className="space-y-5 py-2">
      {metrics.map((m) => (
        <div key={m.sector} className="space-y-1.5">
          <div className="flex items-baseline justify-between text-xs sm:text-sm">
            <span className="font-medium text-[#0D1B2A]">{m.sector}</span>
            <div className="font-mono text-xs flex items-center gap-3">
              <span className="text-[#6B7280]">v1.4: {m.baseline}%</span>
              <span className="text-[#0A369D] font-semibold">
                v2.1: {m.current}%
              </span>
              <span className="text-[#1B5E63] bg-[#E6F4F1] px-1.5 py-0.5">
                {m.delta}
              </span>
            </div>
          </div>
          <div className="relative h-4 bg-[#F2E9D8]/70 overflow-hidden">
            {/* Baseline marker */}
            <div
              className="absolute inset-y-0 left-0 bg-[#9CA3AF]/45 transition-all duration-700"
              style={{ width: `${m.baseline}%` }}
            />
            {/* Current checkpoint bar */}
            <div
              className="absolute inset-y-0 left-0 bg-[#0A369D] transition-all duration-700"
              style={{ width: `${m.current}%`, opacity: 0.9 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
