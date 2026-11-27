import React from "react";
import Link from "next/link";
import { FutureHorizonMotif } from "@/components/ScientificMotifs";

export const metadata = {
  title: "06 Forecasts — Labour Market Intelligence Lab",
  description:
    "Occupational outlooks, skills projections, and industry demand scenarios.",
};

const OUTLOOKS = [
  {
    sector: "Clean Energy & Grid",
    horizon: "12–24 months",
    projection: "+19.3% emerging task-bundle shift",
    summary:
      "High-voltage protection, substation telemetry, and battery storage integration show sustained structural shortages across industrial corridors.",
  },
  {
    sector: "Advanced Manufacturing",
    horizon: "12–18 months",
    projection: "+14.1% mechatronics & PLC demand",
    summary:
      "Predictive maintenance and multi-axis CNC programming continue pulling skilled technicians from adjacent traditional trades.",
  },
  {
    sector: "Automotive & Mobility",
    horizon: "18–24 months",
    projection: "+11.8% EV diagnostics transition",
    summary:
      "Powertrain electrification drives rapid retraining demand in high-voltage safety and embedded firmware verification.",
  },
];

export default function ForecastsPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          06 / FORECASTS
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          Occupational, skills &amp; industry outlooks.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-12">
          Forward-looking assessments produced under stated assumptions and
          calibrated against held-out labour releases.
        </p>

        <div className="py-6 border-y border-[#171717]/12 mb-14">
          <FutureHorizonMotif className="w-full h-40" />
          <p className="font-mono text-[11px] text-[#6E6D66] mt-2">
            Fig. F1 — Future horizon contours illustrating diverging 12–24 month
            occupational trajectories.
          </p>
        </div>

        <div className="divide-y divide-[#171717]/12 border-b border-[#171717]/12">
          {OUTLOOKS.map((o) => (
            <div
              key={o.sector}
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <span className="md:col-span-3 font-mono text-xs text-[#5E7361] uppercase">
                {o.horizon}
              </span>
              <div className="md:col-span-6">
                <h2 className="font-serif text-2xl text-[#171717] mb-2">
                  {o.sector}
                </h2>
                <p className="text-sm text-[#6E6D66] leading-relaxed">
                  {o.summary}
                </p>
              </div>
              <span className="md:col-span-3 md:text-right font-mono text-xs text-[#171717]">
                {o.projection}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-12 font-mono text-xs uppercase tracking-wider">
          <Link href="/playground" className="text-[#5E7361] hover:underline">
            Test custom assumptions in the Playground →
          </Link>
        </div>
      </div>
    </div>
  );
}
