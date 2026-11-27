import React from "react";
import { ResearchInstrumentMotif } from "@/components/ScientificMotifs";

export const metadata = {
  title: "04 Data — Labour Market Intelligence Lab",
  description:
    "Data catalogue, labour market indicators, historical observations, and source provenance.",
};

const DATASETS = [
  {
    id: "DATA-v4.2",
    name: "Longitudinal Vacancy & Wage Corpus",
    records: "14.8M observations",
    provenance: "Deduplicated regional portals, NQF/EQF normalised, watermarked",
  },
  {
    id: "DATA-SKILL-18K",
    name: "Occupational Task-Bundle Graph",
    records: "18,400 task primitives",
    provenance: "Mapped to OFO & ISCO-08 with quarterly task-drift updates",
  },
  {
    id: "DATA-SHOCK-312",
    name: "Held-Out Regional Labour Shocks",
    records: "312 evaluation events",
    provenance: "Post-cutoff realised vacancy and wage releases for strict scoring",
  },
];

export default function DataPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          04 / DATA
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          Data catalogue, provenance &amp; labour indicators.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-12">
          Every dataset used in our models carries explicit temporal
          watermarking, schema versioning, and source documentation to prevent
          evaluation leakage.
        </p>

        <div className="py-6 border-y border-[#171717]/12 mb-14">
          <ResearchInstrumentMotif className="w-full h-40" />
        </div>

        <div className="divide-y divide-[#171717]/12 border-b border-[#171717]/12">
          {DATASETS.map((d) => (
            <div
              key={d.id}
              className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <span className="md:col-span-2 font-mono text-xs text-[#5E7361]">
                {d.id}
              </span>
              <div className="md:col-span-7">
                <h2 className="font-serif text-2xl text-[#171717] mb-1">
                  {d.name}
                </h2>
                <p className="text-sm text-[#6E6D66]">{d.provenance}</p>
              </div>
              <span className="md:col-span-3 md:text-right font-mono text-xs text-[#171717]">
                {d.records}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
