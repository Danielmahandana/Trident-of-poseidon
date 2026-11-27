"use client";

import React, { useEffect, useRef } from "react";
import nationalData from "@/web_data/01_national_trends.json";
import provincialData from "@/web_data/02_provincial_comparison.json";
import analysis from "@/web_data/research_analysis.json";

/**
 * Motif 01: Networks — Animated SA Labour & Education Cohort Network
 * Driven by real 2024Q4 Stats SA LMDSA/QLFS figures with traveling SVG signal pulses.
 */
export function SkillsEcosystemMotif({
  className = "w-full h-48",
}: {
  className?: string;
}) {
  const nodes = [
    { x: 74, y: 108, r: 4, signal: false, label: "WAP 45.8M" },
    { x: 185, y: 60, r: 4.2, signal: true, label: "TERTIARY 14.6%" },
    { x: 192, y: 146, r: 3.5, signal: false, label: "MATRIC 33.6%" },
    { x: 318, y: 48, r: 3.8, signal: false, label: "EMPLOYED 17.4M" },
    { x: 324, y: 118, r: 4.2, signal: false, label: "INCOMP. SEC 39.4%" },
    { x: 446, y: 74, r: 5, signal: true, label: "YOUTH 15–24 · 59.6%" },
    { x: 454, y: 148, r: 4, signal: true, label: "NEET 33.5%" },
  ];

  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 6],
  ];

  return (
    <svg
      viewBox="0 0 600 190"
      fill="none"
      className={className}
      aria-label="Animated South African labour and education cohort network"
    >
      {edges.map(([a, b], i) => {
        const isSignal = nodes[a].signal || nodes[b].signal;
        const pathId = `lmi-edge-${i}`;
        const d = `M ${nodes[a].x} ${nodes[a].y} L ${nodes[b].x} ${nodes[b].y}`;
        return (
          <g key={i}>
            <path
              id={pathId}
              d={d}
              stroke={isSignal ? "#5E7361" : "#171717"}
              strokeOpacity={isSignal ? 0.32 : 0.16}
              strokeWidth={isSignal ? 1.1 : 0.85}
            />
            {isSignal && (
              <>
                <path
                  d={d}
                  stroke="#5E7361"
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                  className="animate-lmi-dash"
                />
                <circle r="2" fill="#5E7361" opacity="0.9">
                  <animateMotion
                    dur={`${4.5 + (i % 3) * 1.4}s`}
                    repeatCount="indefinite"
                    path={d}
                  />
                </circle>
              </>
            )}
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <g key={i}>
          {n.signal && (
            <>
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r + 7}
                stroke="#5E7361"
                strokeOpacity="0.4"
                strokeDasharray="2 2"
                className="animate-lmi-pulse"
              />
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r + 13}
                stroke="#5E7361"
                strokeOpacity="0.16"
                className="animate-lmi-pulse"
                style={{ animationDelay: `${0.8 + i * 0.35}s` }}
              />
            </>
          )}
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill={n.signal ? "#5E7361" : "#171717"}
          />
          <text
            x={n.x + 10}
            y={n.y + 3}
            className="font-mono text-[8.5px] tracking-wide"
            fill={n.signal ? "#5E7361" : "#6E6D66"}
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * Motif 02: Contours — Real 40-Quarter Trajectory Contours (2015Q1–2024Q4)
 * Plots actual Stats SA official & expanded unemployment contours with COVID-19 & 2021Q4 peak markers.
 */
export function FutureHorizonMotif({
  className = "w-full h-44",
}: {
  className?: string;
}) {
  const rows = nationalData.data;
  const W = 640;
  const H = 170;
  const xAt = (i: number) => 20 + (i / (rows.length - 1)) * (W - 40);
  const yAt = (v: number) => H - 24 - ((v - 18) / 30) * (H - 46);

  const officialPath = rows
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(d.official_rate).toFixed(1)}`)
    .join(" ");
  const expandedPath = rows
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(d.expanded_rate).toFixed(1)}`)
    .join(" ");

  const peakIdx = rows.findIndex((d) => d.period === "2021Q4");
  const covidIdx = rows.findIndex((d) => d.period === "2020Q2");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      fill="none"
      className={className}
      aria-label="Animated 2015–2024 South Africa unemployment contour trajectory"
    >
      {/* Subtle topographic contour echoes */}
      {[-12, -6, 6, 12].map((offset, idx) => (
        <path
          key={offset}
          d={officialPath}
          transform={`translate(0, ${offset})`}
          stroke="#171717"
          strokeOpacity="0.1"
          strokeWidth="0.8"
          className="animate-lmi-contour"
          style={{ animationDelay: `${idx * 0.7}s` }}
        />
      ))}

      {/* Expanded rate trajectory */}
      <path
        d={expandedPath}
        stroke="#5E7361"
        strokeOpacity="0.85"
        strokeWidth="1.6"
        className="animate-lmi-dash"
      />

      {/* Official rate trajectory */}
      <path d={officialPath} stroke="#171717" strokeOpacity="0.75" strokeWidth="1.4" />

      {/* 2020Q2 Lockdown Trough */}
      {covidIdx >= 0 && (
        <g>
          <circle
            cx={xAt(covidIdx)}
            cy={yAt(rows[covidIdx].official_rate)}
            r="3"
            fill="#171717"
          />
          <text
            x={xAt(covidIdx) - 24}
            y={yAt(rows[covidIdx].official_rate) + 15}
            className="font-mono text-[8.5px]"
            fill="#6E6D66"
          >
            2020Q2 · 23.1%
          </text>
        </g>
      )}

      {/* 2021Q4 Peak Marker */}
      {peakIdx >= 0 && (
        <g>
          <circle
            cx={xAt(peakIdx)}
            cy={yAt(rows[peakIdx].official_rate)}
            r="9"
            stroke="#5E7361"
            strokeOpacity="0.35"
            className="animate-lmi-pulse"
          />
          <circle
            cx={xAt(peakIdx)}
            cy={yAt(rows[peakIdx].official_rate)}
            r="3.5"
            fill="#5E7361"
          />
          <text
            x={xAt(peakIdx) + 10}
            y={yAt(rows[peakIdx].official_rate) - 6}
            className="font-mono text-[8.5px]"
            fill="#5E7361"
          >
            2021Q4 PEAK · {analysis.kpis.peak_official_rate.value.toFixed(1)}%
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * Motif 03: Observations — Spatial & Provincial Observation Instrument
 * Counter-rotating rings locking onto real 2024Q4 provincial & geo-type benchmarks.
 */
export function ResearchInstrumentMotif({
  className = "w-full h-44",
}: {
  className?: string;
}) {
  const markers = [
    { x: 52, y: -44, label: "TRADITIONAL 41.5%" },
    { x: -64, y: -28, label: "NW 41.1%" },
    { x: 40, y: 36, label: "URBAN 29.4%" },
    { x: -42, y: 40, label: "WC 19.3%" },
  ];

  return (
    <svg
      viewBox="0 0 460 180"
      fill="none"
      className={className}
      aria-label="Animated spatial and provincial labour observation instrument"
    >
      <g transform="translate(230, 90)">
        <circle
          cx="0"
          cy="0"
          r="24"
          stroke="#171717"
          strokeOpacity="0.2"
          strokeDasharray="3 3"
          className="animate-lmi-spin"
        />
        <circle cx="0" cy="0" r="46" stroke="#171717" strokeOpacity="0.16" />
        <circle
          cx="0"
          cy="0"
          r="68"
          stroke="#5E7361"
          strokeOpacity="0.55"
          strokeDasharray="6 4"
          className="animate-lmi-spin-rev"
        />
        <circle cx="0" cy="0" r="84" stroke="#171717" strokeOpacity="0.12" />

        <line x1="-130" y1="0" x2="130" y2="0" stroke="#171717" strokeOpacity="0.14" />
        <line x1="0" y1="-88" x2="0" y2="88" stroke="#171717" strokeOpacity="0.14" />

        {/* Sweeping observation arm */}
        <g className="animate-lmi-spin" style={{ animationDuration: "24s" }}>
          <line
            x1="0"
            y1="0"
            x2="68"
            y2="0"
            stroke="#5E7361"
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
          <circle cx="68" cy="0" r="2.2" fill="#5E7361" />
        </g>

        {markers.map((m, idx) => (
          <g key={m.label}>
            <line
              x1="0"
              y1="0"
              x2={m.x}
              y2={m.y}
              stroke="#5E7361"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
            <circle
              cx={m.x}
              cy={m.y}
              r="7"
              stroke="#5E7361"
              strokeOpacity="0.3"
              className="animate-lmi-pulse"
              style={{ animationDelay: `${idx * 0.9}s` }}
            />
            <circle cx={m.x} cy={m.y} r="3" fill={idx === 0 ? "#5E7361" : "#171717"} />
            <text
              x={m.x > 0 ? m.x + 8 : m.x - 8}
              y={m.y + 3}
              textAnchor={m.x > 0 ? "start" : "end"}
              className="font-mono text-[8.5px]"
              fill={idx === 0 ? "#5E7361" : "#6E6D66"}
            >
              {m.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Reusable Animated Halftone Elevation Field driven by real 40-quarter QLFS series.
 * Ink stipples trace Official Rate; Sage ridge traces Expanded Rate (2015Q1–2024Q4).
 */
export function HalftoneLandscapeIllustration({
  className = "w-full h-56",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rows = nationalData.data;
    let animId = 0;
    let width = 0;
    let height = 0;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const draw = () => {
      if (!reduced) t += 0.015;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.floor(width / 7);
      const gridRows = Math.floor(height / 7);

      for (let c = 0; c < cols; c++) {
        const nx = c / Math.max(cols - 1, 1);
        const fIdx = nx * (rows.length - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(i0 + 1, rows.length - 1);
        const frac = fIdx - i0;

        const official =
          rows[i0].official_rate * (1 - frac) + rows[i1].official_rate * frac;
        const expanded =
          rows[i0].expanded_rate * (1 - frac) + rows[i1].expanded_rate * frac;

        // Map rates (18%..50%) into vertical canvas normalized height
        const expRidge = 1 - (expanded - 18) / 34 + Math.sin(nx * 8 + t) * 0.012;
        const offRidge = 1 - (official - 18) / 34 + Math.cos(nx * 6 - t) * 0.01;

        for (let r = 0; r < gridRows; r++) {
          const ny = r / Math.max(gridRows - 1, 1);
          if (ny < expRidge) continue;

          const inExpandedBand = ny >= expRidge && ny < offRidge;
          const depth = (ny - expRidge) / Math.max(1 - expRidge, 0.01);
          const shimmer = Math.sin(c * 0.35 + r * 0.25 + t);

          ctx.fillStyle = inExpandedBand ? "#5E7361" : "#171717";
          ctx.globalAlpha = inExpandedBand
            ? 0.45 + shimmer * 0.14
            : Math.min(0.52, 0.12 + depth * 0.38 + shimmer * 0.05);

          const size = depth > 0.55 ? 2.0 : 1.4;
          ctx.fillRect(c * 7, r * 7, size, size);
        }
      }

      ctx.globalAlpha = 1;
      if (!reduced) animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`${className} block`}
      aria-label="Animated halftone elevation field of 2015–2024 South Africa official and expanded unemployment"
    />
  );
}

/**
 * Reusable Animated Stepped Strata driven by real 2024Q4 Provincial Unemployment Rankings.
 */
export function SteppedStrataIllustration({
  className = "w-full h-24",
}: {
  className?: string;
}) {
  const sorted = [...provincialData.comparison]
    .sort((a, b) => b.official_rate_end - a.official_rate_end)
    .slice(0, 6);

  return (
    <svg
      viewBox="0 0 1000 84"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-label="Animated provincial unemployment strata illustration"
    >
      {sorted.map((p, i) => {
        const leftW = p.official_rate_end * 6.8;
        const rightW = p.expanded_rate_end * 5.2;
        return (
          <g key={p.province}>
            <rect
              x="0"
              y={10 + i * 11}
              width={leftW}
              height="6.5"
              fill={i === 0 ? "#5E7361" : "#171717"}
              fillOpacity={i === 0 ? 0.78 : 0.14 + (5 - i) * 0.09}
              className="animate-lmi-strata"
              style={{
                transformOrigin: "left center",
                animationDelay: `${i * 0.45}s`,
              }}
            />
            <rect
              x={1000 - rightW}
              y={10 + i * 11}
              width={rightW}
              height="6.5"
              fill={i === 0 ? "#5E7361" : "#B9A88C"}
              fillOpacity={i === 0 ? 0.65 : 0.25 + (5 - i) * 0.08}
              className="animate-lmi-strata"
              style={{
                transformOrigin: "right center",
                animationDelay: `${i * 0.55}s`,
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}
