"use client";

import React, { useEffect, useRef } from "react";

/**
 * Motif 01: Networks — Animated Skills Ecosystem
 * Signal pulses flow along edges; emerging sage nodes softly breathe.
 */
export function SkillsEcosystemMotif({
  className = "w-full h-48",
}: {
  className?: string;
}) {
  const nodes = [
    { x: 90, y: 120, r: 3.5, signal: false, label: "OCC-412" },
    { x: 185, y: 78, r: 4, signal: false, label: "MECH" },
    { x: 195, y: 152, r: 3, signal: false, label: "" },
    { x: 310, y: 55, r: 4.5, signal: true, label: "SIGNAL · PLC" },
    { x: 325, y: 118, r: 3.5, signal: false, label: "GRID" },
    { x: 430, y: 85, r: 5, signal: true, label: "EMERGING · HV" },
    { x: 450, y: 150, r: 3, signal: false, label: "" },
    { x: 540, y: 65, r: 3.5, signal: false, label: "SYS-09" },
  ];

  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 7],
  ];

  return (
    <svg
      viewBox="0 0 600 190"
      fill="none"
      className={className}
      aria-label="Animated skills ecosystem network illustration"
    >
      {edges.map(([a, b], i) => {
        const isSignal = nodes[a].signal || nodes[b].signal;
        return (
          <g key={i}>
            <line
              x1={nodes[a].x}
              y1={nodes[a].y}
              x2={nodes[b].x}
              y2={nodes[b].y}
              stroke={isSignal ? "#5E7361" : "#171717"}
              strokeOpacity={isSignal ? 0.28 : 0.18}
              strokeWidth={isSignal ? 1.1 : 0.85}
            />
            {isSignal && (
              <line
                x1={nodes[a].x}
                y1={nodes[a].y}
                x2={nodes[b].x}
                y2={nodes[b].y}
                stroke="#5E7361"
                strokeOpacity="0.85"
                strokeWidth="1.25"
                className="animate-lmi-dash"
              />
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
                strokeOpacity="0.18"
                className="animate-lmi-pulse"
                style={{ animationDelay: "1.4s" }}
              />
            </>
          )}
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill={n.signal ? "#5E7361" : "#171717"}
          />
          {n.label && (
            <text
              x={n.x + 10}
              y={n.y + 3}
              className="font-mono text-[9px]"
              fill={n.signal ? "#5E7361" : "#6E6D66"}
            >
              {n.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/**
 * Motif 02: Contours — Animated Future Horizon
 * Topographic lines gently drift; the sage trajectory flows outward.
 */
export function FutureHorizonMotif({
  className = "w-full h-44",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 640 170"
      fill="none"
      className={className}
      aria-label="Animated future horizon topographic contours illustration"
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M 0 ${130 - i * 14} C 160 ${122 - i * 12}, 260 ${
            95 - i * 10
          }, 360 ${88 - i * 9} C 460 ${80 - i * 11}, 540 ${60 - i * 14}, 640 ${
            42 - i * 8
          }`}
          stroke={i === 3 ? "#5E7361" : "#171717"}
          strokeOpacity={i === 3 ? 0.85 : 0.16 + i * 0.04}
          strokeWidth={i === 3 ? 1.5 : 0.85}
          className={
            i === 3 ? "animate-lmi-dash" : "animate-lmi-contour"
          }
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}
      <circle
        cx="360"
        cy="61"
        r="9"
        stroke="#5E7361"
        strokeOpacity="0.35"
        className="animate-lmi-pulse"
      />
      <circle cx="360" cy="61" r="3.5" fill="#5E7361" />
      <text x="374" y="64" className="font-mono text-[9px]" fill="#5E7361">
        T+12M DIVERGENCE
      </text>
    </svg>
  );
}

/**
 * Motif 03: Observations — Animated Research Instrument
 * Concentric measurement rings counter-rotate; radial sweep scans observations.
 */
export function ResearchInstrumentMotif({
  className = "w-full h-44",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 180"
      fill="none"
      className={className}
      aria-label="Animated research observation instrument illustration"
    >
      <g transform="translate(200, 90)">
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
        <circle cx="0" cy="0" r="84" stroke="#171717" strokeOpacity="0.14" />

        <line
          x1="-110"
          y1="0"
          x2="110"
          y2="0"
          stroke="#171717"
          strokeOpacity="0.14"
        />
        <line
          x1="0"
          y1="-88"
          x2="0"
          y2="88"
          stroke="#171717"
          strokeOpacity="0.14"
        />

        {/* Slowly sweeping observation arm */}
        <g className="animate-lmi-spin" style={{ animationDuration: "28s" }}>
          <line
            x1="0"
            y1="0"
            x2="68"
            y2="0"
            stroke="#5E7361"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <circle cx="68" cy="0" r="2.2" fill="#5E7361" />
        </g>

        <circle
          cx="48"
          cy="-48"
          r="8"
          stroke="#5E7361"
          strokeOpacity="0.35"
          className="animate-lmi-pulse"
        />
        <circle cx="48" cy="-48" r="3.5" fill="#5E7361" />
        <line
          x1="0"
          y1="0"
          x2="48"
          y2="-48"
          stroke="#5E7361"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <text x="58" y="-45" className="font-mono text-[9px]" fill="#5E7361">
          OBS-04 · 0.94
        </text>
      </g>
    </svg>
  );
}

/**
 * Reusable Animated Illustration inspired by the Dithered/Halftone Landscape screenshot.
 * Renders a living ASCII/stipple mountain-and-valley labour landscape on HTML5 Canvas.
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
      if (!reduced) t += 0.012;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.floor(width / 7);
      const rows = Math.floor(height / 7);

      for (let c = 0; c < cols; c++) {
        const nx = c / Math.max(cols - 1, 1);
        // Two overlapping mountain ridges + gentle animated drift
        const ridge1 =
          0.32 +
          0.26 * Math.sin(nx * Math.PI * 2.2 + 0.6) +
          0.08 * Math.cos(nx * 11 + t * 0.6);
        const ridge2 =
          0.52 +
          0.22 * Math.cos(nx * Math.PI * 1.8 - 0.5) +
          0.06 * Math.sin(nx * 9 - t * 0.5);

        const peak = Math.min(ridge1, ridge2);

        for (let r = 0; r < rows; r++) {
          const ny = r / Math.max(rows - 1, 1);
          if (ny < peak) continue;

          const depth = (ny - peak) / Math.max(1 - peak, 0.01);
          const wave = Math.sin(c * 0.45 + r * 0.35 + t);
          if (depth < 0.08 && wave < -0.2) continue;

          const isSignalBand =
            Math.abs(ny - ridge1) < 0.035 && nx > 0.25 && nx < 0.78;

          ctx.fillStyle = isSignalBand ? "#5E7361" : "#171717";
          ctx.globalAlpha = isSignalBand
            ? 0.75
            : Math.min(0.55, 0.1 + depth * 0.42 + wave * 0.06);

          const size = depth > 0.55 ? 2.1 : 1.4;
          ctx.fillRect(c * 7, r * 7, size, size);
        }
      }

      ctx.globalAlpha = 1;
      if (!reduced) {
        animId = requestAnimationFrame(draw);
      }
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
      aria-label="Animated halftone labour landscape illustration"
    />
  );
}

/**
 * Reusable Animated Illustration inspired by the 'Stillness' stepped strata screenshot.
 */
export function SteppedStrataIllustration({
  className = "w-full h-24",
}: {
  className?: string;
}) {
  const left = [52, 84, 120, 162, 210, 260];
  const right = [60, 96, 138, 184, 232];

  return (
    <svg
      viewBox="0 0 1000 84"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-label="Animated stepped topographic strata illustration"
    >
      {left.map((w, i) => (
        <rect
          key={`l-${i}`}
          x="0"
          y={12 + i * 11}
          width={w}
          height="7"
          fill={i === 3 ? "#5E7361" : "#171717"}
          fillOpacity={i === 3 ? 0.75 : 0.12 + i * 0.1}
          className="animate-lmi-strata"
          style={{
            transformOrigin: "left center",
            animationDelay: `${i * 0.45}s`,
          }}
        />
      ))}
      {right.map((w, i) => (
        <rect
          key={`r-${i}`}
          x={1000 - w}
          y={20 + i * 11}
          width={w}
          height="7"
          fill={i === 2 ? "#5E7361" : "#B9A88C"}
          fillOpacity={i === 2 ? 0.7 : 0.25 + i * 0.12}
          className="animate-lmi-strata"
          style={{
            transformOrigin: "right center",
            animationDelay: `${i * 0.55}s`,
          }}
        />
      ))}
    </svg>
  );
}
