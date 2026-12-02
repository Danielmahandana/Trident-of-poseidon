"use client";

import React, { useState } from "react";
import analysis from "@/web_data/research_analysis.json";
import { ResearchMonograph } from "./ResearchMonograph";
import { HalftoneLandscapeIllustration } from "./ScientificMotifs";
import { Reveal } from "./Reveal";

const STUDIES = [
  {
    id: "sa-qlfs-2015-2024",
    code: "STUDY-01",
    status: "Published · Interactive Monograph",
    coverage: analysis.metadata.coverage,
    title: analysis.metadata.title,
    source: analysis.metadata.source,
    summary:
      "40-quarter microdata study examining South Africa's structural rise in unemployment (+5.37 pp), provincial disparities, youth NEET exclusion (59.64% official), education premiums, and spatial divides.",
    highlights: [
      `Official (2024Q4): ${analysis.kpis.official_rate_latest.toFixed(2)}%`,
      `Expanded: ${analysis.kpis.expanded_rate_latest.toFixed(2)}%`,
      `Youth 15–24: ${analysis.kpis.youth_15_24_official_latest.toFixed(2)}%`,
    ],
  },
];

export function ResearchIndex() {
  const [openStudyId, setOpenStudyId] = useState<string | null>(null);

  if (openStudyId === "sa-qlfs-2015-2024") {
    return (
      <div className="bg-[#F5F2EA]">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 pt-24 -mb-16 relative z-10">
          <button
            onClick={() => setOpenStudyId(null)}
            className="font-mono text-xs uppercase tracking-wider text-[#5E7361] hover:text-[#171717] transition-colors cursor-pointer"
          >
            ← All Research Studies
          </button>
        </div>
        <ResearchMonograph />
      </div>
    );
  }

  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Index Rail */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-5">
              RESEARCH · ARCHIVE
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-[#171717] font-medium">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#5E7361] shrink-0" />
                <span>Active Studies ({STUDIES.length})</span>
              </div>
              <p className="text-xs text-[#6E6D66] pl-4 leading-relaxed">
                Select any study to open its full interactive monograph,
                confidence intervals, and figures.
              </p>
            </div>
          </aside>

          {/* Right Grouped Studies List */}
          <div className="lg:col-span-9 max-w-[740px]">
            <header className="mb-12">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-4">
                01 / RESEARCH STUDIES
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.08] text-[#171717] mb-5">
                Empirical investigations into South Africa&apos;s labour market.
              </h1>
              <p className="text-base text-[#6E6D66] leading-relaxed">
                Each study is published as an open, interactive monograph backed
                directly by versioned microdata in{" "}
                <code className="font-mono text-xs text-[#171717]">web_data/</code>.
              </p>
            </header>

            <Reveal>
              <div className="py-5 border-y border-[#171717]/12 mb-12">
                <HalftoneLandscapeIllustration className="w-full h-44" />
              </div>
            </Reveal>

            <div className="divide-y divide-[#171717]/15 border-b border-[#171717]/15">
              {STUDIES.map((study) => (
                <Reveal key={study.id}>
                  <button
                    onClick={() => setOpenStudyId(study.id)}
                    className="w-full text-left py-8 group cursor-pointer transition-colors hover:bg-[#171717]/[0.015]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] mb-3">
                      <span className="text-[#5E7361] tracking-wider uppercase">
                        {study.code} · {study.status}
                      </span>
                      <span className="text-[#6E6D66]">{study.coverage}</span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] group-hover:text-[#5E7361] transition-colors mb-3">
                      {study.title}
                    </h2>

                    <p className="text-sm sm:text-base text-[#4B4A45] leading-relaxed mb-5">
                      {study.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-5 font-mono text-xs text-[#6E6D66]">
                        {study.highlights.map((h) => (
                          <span key={h}>{h}</span>
                        ))}
                      </div>
                      <span className="font-mono text-xs uppercase tracking-wider text-[#5E7361] group-hover:translate-x-1 transition-transform">
                        Open Study →
                      </span>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
