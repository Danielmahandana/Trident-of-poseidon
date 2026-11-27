"use client";

import React, { useState } from "react";
import behaviourData from "@/data/behaviour.json";
import { EditorialDiamond } from "./TridentMark";

export function BehaviourInspector() {
  const cases = behaviourData.cases;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = cases[selectedIdx];

  return (
    <section
      id="behaviour"
      className="relative bg-[#FAF8F4] text-[#0D1B2A] py-16 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#0A369D]/15 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <EditorialDiamond className="w-3.5 h-3.5" color="#0A369D" />
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#0A369D]">
                MODEL BEHAVIOUR &amp; AUDITS
              </p>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl tracking-tight text-[#0D1B2A]">
              How Poseidon Reasons Under Shock
            </h1>
          </div>

          {/* Unboxed underline case switcher */}
          <div className="flex flex-wrap gap-6">
            {cases.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setSelectedIdx(idx)}
                className={`pb-2 text-xs font-mono tracking-wider uppercase transition-all duration-300 cursor-pointer border-b-2 ${
                  idx === selectedIdx
                    ? "text-[#0A369D] border-[#0A369D] font-semibold"
                    : "text-[#6B7280] border-transparent hover:text-[#0D1B2A]"
                }`}
              >
                Case 0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Open Editorial Case Study (no outer box) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#0A369D]">
              {current.tag}
            </span>
            <span className="font-mono text-xs text-[#6B7280]">
              Source: data/behaviour.json
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl text-[#0D1B2A] mb-4 max-w-3xl">
            {current.title}
          </h2>
          <p className="text-sm sm:text-base text-[#374151] leading-relaxed max-w-3xl mb-14">
            {current.prompt}
          </p>

          {/* 4-Stage Open Reasoning Chain with hairline top bar & nodes */}
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 pt-6 border-t border-[#0A369D]/15">
            {current.nodes.map((node) => (
              <div key={node.stage} className="relative">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-2 h-2 rounded-full bg-[#0A369D]" />
                  <span className="font-mono text-[10px] tracking-widest uppercase text-[#0A369D]">
                    {node.stage}
                  </span>
                </div>
                <h3 className="font-medium text-base text-[#0D1B2A] mb-1.5">
                  {node.label}
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  {node.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Unboxed Side-by-side Typographic Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 py-10 border-y border-[#0A369D]/15">
            {/* Baseline */}
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-mono text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  {current.comparison.baseline.model}
                </span>
                <span className="font-mono text-[11px] text-[#D95D39]">
                  {current.comparison.baseline.status}
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#374151] leading-relaxed mb-6">
                {current.comparison.baseline.prediction}
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[11px] text-[#6B7280]">
                  <span>Calibration confidence</span>
                  <span>{current.comparison.baseline.confidence}%</span>
                </div>
                <div className="h-[3px] bg-[#0D1B2A]/10">
                  <div
                    className="h-full bg-[#D95D39] transition-all duration-700"
                    style={{
                      width: `${current.comparison.baseline.confidence}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Current Poseidon Checkpoint */}
            <div className="md:border-l md:border-[#0A369D]/15 md:pl-14">
              <div className="flex items-baseline justify-between mb-3">
                <span className="font-mono text-xs font-semibold text-[#0A369D] uppercase tracking-wider">
                  {current.comparison.current.model}
                </span>
                <span className="font-mono text-[11px] text-[#1B5E63]">
                  {current.comparison.current.status}
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#0D1B2A] leading-relaxed mb-6">
                {current.comparison.current.prediction}
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[11px] text-[#0A369D]">
                  <span>Calibration confidence</span>
                  <span>{current.comparison.current.confidence}%</span>
                </div>
                <div className="h-[3px] bg-[#0A369D]/15">
                  <div
                    className="h-full bg-[#0A369D] transition-all duration-700"
                    style={{
                      width: `${current.comparison.current.confidence}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Audit Note */}
          <div className="mt-8 flex flex-col sm:flex-row sm:items-baseline gap-2.5 text-xs sm:text-sm text-[#4B5563]">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#0A369D] font-semibold shrink-0">
              Mechanistic Audit —
            </span>
            <span className="italic font-serif text-base text-[#1F2937]">
              {current.auditNote}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
