"use client";

import React, { useMemo, useState } from "react";

const SECTORS = [
  {
    id: "manufacturing",
    name: "Advanced Manufacturing",
    baseGrowth: 4.2,
    elasticity: 1.35,
    topSkills: [
      "PLC & Industrial Telemetry",
      "Predictive Maintenance Modelling",
      "Robotic Cell Calibration",
    ],
  },
  {
    id: "energy",
    name: "Clean Energy & Grid",
    baseGrowth: 7.8,
    elasticity: 1.65,
    topSkills: [
      "High-Voltage Protection Relays",
      "Battery Storage Integration",
      "Grid Load Forecasting",
    ],
  },
  {
    id: "automotive",
    name: "Automotive & Mobility",
    baseGrowth: 3.1,
    elasticity: 1.48,
    topSkills: [
      "EV Powertrain Diagnostics",
      "Embedded Firmware Verification",
      "Lightweight Composite Tooling",
    ],
  },
  {
    id: "metals",
    name: "Metals & Engineering",
    baseGrowth: 2.6,
    elasticity: 1.15,
    topSkills: [
      "CNC Multi-Axis Programming",
      "Non-Destructive Ultrasonic Testing",
      "Process Energy Optimisation",
    ],
  },
];

export function PlaygroundInstrument() {
  const [sectorId, setSectorId] = useState(SECTORS[0].id);
  const [horizon, setHorizon] = useState(12); // months
  const [diffusion, setDiffusion] = useState(0.55); // 0.1 to 1.0

  const sector = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];

  const { baselinePath, projectedPath, upperBand, lowerBand, finalDelta } =
    useMemo(() => {
      const steps = 8;
      const W = 680;
      const H = 260;
      const padL = 44;
      const padR = 24;
      const padT = 24;
      const padB = 34;

      const xAt = (i: number) => padL + (i / steps) * (W - padL - padR);
      const yAt = (val: number) =>
        H - padB - ((val - 90) / 45) * (H - padT - padB);

      const basePts: string[] = [];
      const projPts: string[] = [];
      const upPts: string[] = [];
      const loPts: string[] = [];

      let lastVal = 100;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * (horizon / 12);
        const baseVal = 100 + sector.baseGrowth * t;
        const projVal =
          100 +
          sector.baseGrowth * t +
          diffusion * 11.5 * sector.elasticity * Math.pow(t, 1.15);
        const spread = 1.8 + t * (4.5 + diffusion * 3.2);

        basePts.push(`${xAt(i)},${yAt(baseVal)}`);
        projPts.push(`${xAt(i)},${yAt(projVal)}`);
        upPts.push(`${xAt(i)},${yAt(projVal + spread)}`);
        loPts.unshift(`${xAt(i)},${yAt(projVal - spread)}`);
        lastVal = projVal;
      }

      return {
        baselinePath: basePts.join(" "),
        projectedPath: projPts.join(" "),
        upperBand: [...upPts, ...loPts].join(" "),
        lowerBand: loPts.join(" "),
        finalDelta: (lastVal - 100).toFixed(1),
      };
    }, [sector, horizon, diffusion]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      {/* Left Controls — unboxed scientific instrument */}
      <div className="lg:col-span-4 space-y-8 pt-2">
        <div>
          <label className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6E6D66] block mb-3">
            01 · Industry Sector
          </label>
          <div className="space-y-2">
            {SECTORS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSectorId(s.id)}
                className={`w-full text-left py-2 border-b transition-colors flex items-center justify-between text-sm cursor-pointer ${
                  s.id === sectorId
                    ? "border-[#5E7361] text-[#171717] font-medium"
                    : "border-[#171717]/10 text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                <span>{s.name}</span>
                {s.id === sectorId && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5E7361]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider mb-2">
            <span className="text-[#6E6D66]">02 · Forecast Horizon</span>
            <span className="text-[#171717] font-medium">{horizon} months</span>
          </div>
          <input
            type="range"
            min={3}
            max={24}
            step={3}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
            className="w-full accent-[#5E7361] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-[#A4A39A] mt-1">
            <span>3m</span>
            <span>12m</span>
            <span>24m</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider mb-2">
            <span className="text-[#6E6D66]">03 · Tech Diffusion Rate</span>
            <span className="text-[#5E7361] font-medium">
              {Math.round(diffusion * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={diffusion}
            onChange={(e) => setDiffusion(Number(e.target.value))}
            className="w-full accent-[#5E7361] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-[#A4A39A] mt-1">
            <span>Conservative</span>
            <span>Accelerated</span>
          </div>
        </div>
      </div>

      {/* Right Live Simulation Output */}
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-6 border-b border-[#171717]/15">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#5E7361]">
              SIMULATION · {sector.name}
            </span>
            <h3 className="font-serif text-2xl text-[#171717] mt-0.5">
              Projected Skill-Demand Index (T0 = 100)
            </h3>
          </div>
          <div className="text-right">
            <span className="font-serif text-3xl text-[#5E7361]">
              +{finalDelta}%
            </span>
            <span className="block font-mono text-[10px] text-[#6E6D66] uppercase">
              at {horizon}m horizon
            </span>
          </div>
        </div>

        <svg viewBox="0 0 680 260" className="w-full h-auto overflow-visible">
          {[95, 105, 115, 125].map((tick) => {
            const y = 260 - 34 - ((tick - 90) / 45) * (260 - 24 - 34);
            return (
              <g key={tick}>
                <line
                  x1="44"
                  y1={y}
                  x2="656"
                  y2={y}
                  stroke="#171717"
                  strokeOpacity="0.08"
                  strokeDasharray="3 3"
                />
                <text
                  x="36"
                  y={y + 3}
                  textAnchor="end"
                  className="font-mono text-[10px] fill-[#6E6D66]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Confidence interval band */}
          <polygon points={upperBand} fill="#89978A" fillOpacity="0.18" />

          {/* Historical / Baseline linear trend */}
          <polyline
            points={baselinePath}
            fill="none"
            stroke="#A4A39A"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />

          {/* Projected trajectory */}
          <polyline
            points={projectedPath}
            fill="none"
            stroke="#5E7361"
            strokeWidth="2.2"
          />

          <text
            x="656"
            y="248"
            textAnchor="end"
            className="font-mono text-[10px] fill-[#6E6D66]"
          >
            T + {horizon} MONTHS →
          </text>
        </svg>

        {/* Emerging Skills Signal List */}
        <div className="mt-8 pt-6 border-t border-[#171717]/12">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#6E6D66] mb-3">
            Highest-Sensitivity Skill Signals under Current Assumptions
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {sector.topSkills.map((skill, idx) => (
              <div key={skill} className="flex items-start gap-2.5">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#5E7361] shrink-0" />
                <div>
                  <p className="text-sm text-[#171717] font-medium">{skill}</p>
                  <p className="font-mono text-[10px] text-[#6E6D66] mt-0.5">
                    SENSITIVITY +
                    {(
                      (Number(finalDelta) * (1 - idx * 0.16)) /
                      1.4
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
