"use client";

import React, { useState } from "react";
import Link from "next/link";
import analysis from "@/web_data/research_analysis.json";
import { Reveal } from "./Reveal";

export function PublicationsMonograph() {
  const [selectedId, setSelectedId] = useState<string>("all");

  const sections = analysis.sections;
  const visible =
    selectedId === "all"
      ? sections
      : sections.filter((s) => s.id === selectedId);

  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Filter TOC */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-5">
              PUBLICATIONS · INDEX
            </p>
            <nav className="space-y-3">
              <button
                onClick={() => setSelectedId("all")}
                className={`w-full text-left flex items-start gap-2.5 text-sm cursor-pointer transition-colors ${
                  selectedId === "all"
                    ? "text-[#171717] font-medium"
                    : "text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                <span
                  className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                    selectedId === "all" ? "bg-[#5E7361]" : "bg-transparent"
                  }`}
                />
                <span>All Empirical Notes ({sections.length})</span>
              </button>
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full text-left flex items-start gap-2.5 text-sm cursor-pointer transition-colors ${
                    selectedId === s.id
                      ? "text-[#171717] font-medium"
                      : "text-[#6E6D66] hover:text-[#171717]"
                  }`}
                >
                  <span
                    className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                      selectedId === s.id ? "bg-[#5E7361]" : "bg-transparent"
                    }`}
                  />
                  <span className="leading-snug">{s.title}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Publications Editorial Column */}
          <div className="lg:col-span-9 max-w-[740px]">
            <header className="mb-14">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-4">
                02 / PUBLICATIONS &amp; RESEARCH NOTES
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.08] text-[#171717] mb-5">
                Working papers, empirical findings &amp; technical notes.
              </h1>
              <p className="text-base text-[#6E6D66] leading-relaxed">
                Published directly from our Stats SA LMDSA / QLFS microdata
                pipeline ({analysis.metadata.coverage}).
              </p>
            </header>

            {/* Featured Working Paper */}
            <Reveal>
              <div className="py-8 border-y border-[#171717]/15 mb-14">
                <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#5E7361] uppercase tracking-wider mb-3">
                  <span>WORKING PAPER · WP-2026-01</span>
                  <span>{analysis.metadata.coverage}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.metadata.title}
                </h2>
                <p className="text-sm sm:text-base text-[#4B4A45] leading-relaxed mb-5">
                  Comprehensive 40-quarter microdata analysis covering national
                  unemployment dynamics, provincial inequality, youth NEET
                  exclusion, educational attainment premiums, and spatial
                  settlement divides.
                </p>
                <Link
                  href="/research"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#5E7361] hover:underline"
                >
                  Read Interactive Monograph &amp; Figures →
                </Link>
              </div>
            </Reveal>

            {/* Research Notes Stream from web_data */}
            <div className="divide-y divide-[#171717]/12">
              {visible.map((sec) => (
                <Reveal key={sec.id}>
                  <article className="py-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#6E6D66] mb-2">
                      <span className="text-[#5E7361] uppercase tracking-wider">
                        RESEARCH NOTE · {sec.chart_file}
                      </span>
                      <span>Stats SA QLFS</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#171717] mb-3">
                      {sec.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#262624] leading-relaxed mb-4">
                      {sec.summary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-[#6E6D66] list-disc pl-5 mb-4">
                      {sec.key_findings.map((finding, idx) => (
                        <li key={idx}>{finding}</li>
                      ))}
                    </ul>
                    <Link
                      href={`/research#${sec.id}`}
                      className="font-mono text-xs text-[#5E7361] hover:underline"
                    >
                      Inspect interactive figure →
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
