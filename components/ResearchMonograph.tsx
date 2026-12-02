"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import analysis from "@/web_data/research_analysis.json";
import nationalData from "@/web_data/01_national_trends.json";
import provincialData from "@/web_data/02_provincial_comparison.json";
import youthData from "@/web_data/03_youth_neet_trends.json";
import educationData from "@/web_data/04_education_trends.json";
import { Reveal } from "./Reveal";
import {
  RESEARCH_VIDEOS,
  ResearchVideoSection,
} from "./ResearchVideoSection";

const TOC_ITEMS = [
  { id: "introduction", label: "Introduction" },
  { id: "video_labour_dynamics", label: "Video: Labour Dynamics" },
  { id: "national_trajectory", label: "1. Structural Rise (2015–2024)" },
  { id: "provincial_inequality", label: "2. Provincial Disparities" },
  { id: "youth_neet_crisis", label: "3. Youth & NEET Exclusion" },
  { id: "education_premium", label: "4. Education Premium" },
  { id: "spatial_divide", label: "5. Spatial Divide" },
  { id: "video_beneath_headline", label: "Video: Beneath the Headline" },
  { id: "citation", label: "Methodology & Citation" },
];

export function ResearchMonograph() {
  const [activeSection, setActiveSection] = useState("introduction");
  const [hoveredQtr, setHoveredQtr] = useState<number>(
    nationalData.data.length - 1
  );
  const [provMetric, setProvMetric] = useState<
    "official_rate_end" | "expanded_rate_end" | "absorption_rate_end"
  >("official_rate_end");
  const [youthBand, setYouthBand] = useState<"15-24" | "15-34">("15-24");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );

    TOC_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Figure 1: National 40-quarter SVG geometry
  const W = 720;
  const H = 310;
  const pad = { top: 26, right: 24, bottom: 42, left: 48 };
  const nData = nationalData.data;
  const xAt = (i: number) =>
    pad.left + (i / (nData.length - 1)) * (W - pad.left - pad.right);
  const yAt = (v: number) =>
    H - pad.bottom - ((v - 18) / 34) * (H - pad.top - pad.bottom);

  const officialLine = nData
    .map((d, i) => `${xAt(i)},${yAt(d.official_rate)}`)
    .join(" ");
  const expandedLine = nData
    .map((d, i) => `${xAt(i)},${yAt(d.expanded_rate)}`)
    .join(" ");
  const officialCI = [
    ...nData.map((d, i) => `${xAt(i)},${yAt(d.official_rate_ci_high)}`),
    ...nData
      .map((d, i) => `${xAt(i)},${yAt(d.official_rate_ci_low)}`)
      .reverse(),
  ].join(" ");
  const expandedCI = [
    ...nData.map((d, i) => `${xAt(i)},${yAt(d.expanded_rate_ci_high)}`),
    ...nData
      .map((d, i) => `${xAt(i)},${yAt(d.expanded_rate_ci_low)}`)
      .reverse(),
  ].join(" ");

  const activePoint = nData[hoveredQtr] ?? nData[nData.length - 1];
  const covidIdx = nData.findIndex((d) => d.period === "2020Q2");
  const peakIdx = nData.findIndex((d) => d.period === "2021Q4");

  // Figure 3: Youth NEET 40-quarter series
  const ySeries = youthData.series_by_band[youthBand];
  const yYouth = (v: number) =>
    H - pad.bottom - ((v - 10) / 65) * (H - pad.top - pad.bottom);
  const youthOfficialLine = ySeries
    .map((d, i) => `${xAt(i)},${yYouth(d.official_rate)}`)
    .join(" ");
  const youthNeetLine = ySeries
    .map((d, i) => `${xAt(i)},${yYouth(d.neet_share)}`)
    .join(" ");

  const bibtex = `@techreport{lmilab2026qlfs,
  title={${analysis.metadata.title}},
  author={Labour Market Intelligence Lab},
  institution={merSETA},
  source={${analysis.metadata.source}},
  coverage={${analysis.metadata.coverage}},
  year={2026}
}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(bibtex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Left TOC */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-5">
              LMDSA / QLFS · CONTENTS
            </p>
            <nav className="space-y-3">
              {TOC_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`flex items-start gap-2.5 text-sm transition-colors duration-200 ${
                      isActive
                        ? "text-[#171717] font-medium"
                        : "text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    <span
                      className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-300 ${
                        isActive ? "bg-[#5E7361] scale-100" : "bg-transparent"
                      }`}
                    />
                    <span className="leading-snug">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="mt-10 pt-6 border-t border-[#171717]/10 font-mono text-[11px] text-[#6E6D66] space-y-1.5">
              <p>Coverage: 2015Q1–2024Q4</p>
              <p>Quarters: 40 continuous</p>
              <p>Source: Stats SA QLFS</p>
            </div>
          </aside>

          {/* Main Editorial Research Column */}
          <article className="lg:col-span-9 max-w-[740px]">
            <header id="introduction" className="scroll-mt-28 mb-14">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-4">
                01 / EMPIRICAL RESEARCH · {analysis.metadata.coverage}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-[52px] tracking-tight leading-[1.08] text-[#171717] mb-6">
                {analysis.metadata.title}
              </h1>
              <p className="text-base sm:text-lg text-[#6E6D66] leading-relaxed mb-8">
                {analysis.metadata.source}. All series below are computed
                directly from quarterly microdata using a Taylor-linearised
                ratio estimator with PSUs nested in strata.
              </p>

              {/* Real KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-[#171717]/12">
                <div>
                  <span className="font-serif text-2xl sm:text-3xl text-[#171717]">
                    {analysis.kpis.official_rate_latest.toFixed(2)}%
                  </span>
                  <span className="block font-mono text-[10px] text-[#6E6D66] uppercase mt-1">
                    Official (2024Q4)
                  </span>
                </div>
                <div>
                  <span className="font-serif text-2xl sm:text-3xl text-[#5E7361]">
                    {analysis.kpis.expanded_rate_latest.toFixed(2)}%
                  </span>
                  <span className="block font-mono text-[10px] text-[#6E6D66] uppercase mt-1">
                    Expanded (2024Q4)
                  </span>
                </div>
                <div>
                  <span className="font-serif text-2xl sm:text-3xl text-[#171717]">
                    {analysis.kpis.employed_latest_m.toFixed(2)}M
                  </span>
                  <span className="block font-mono text-[10px] text-[#6E6D66] uppercase mt-1">
                    Employed (of {analysis.kpis.working_age_pop_latest_m.toFixed(1)}M)
                  </span>
                </div>
                <div>
                  <span className="font-serif text-2xl sm:text-3xl text-[#171717]">
                    +{analysis.kpis.official_rate_change_pp.toFixed(2)}pp
                  </span>
                  <span className="block font-mono text-[10px] text-[#6E6D66] uppercase mt-1">
                    10-Year Shift
                  </span>
                </div>
              </div>
            </header>

            <ResearchVideoSection
              video={RESEARCH_VIDEOS.labourDynamics}
              order="01"
            />

            {/* Section 1: National Trajectory (40 Quarters with 95% CI) */}
            <section id="national_trajectory" className="scroll-mt-28 mb-20">
              <Reveal>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.sections[0].title}
                </h2>
                <p className="text-[16px] leading-[1.75] text-[#262624] mb-6">
                  {analysis.sections[0].summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 mb-4 border-b border-[#171717]/12 font-mono text-xs">
                  <div className="flex items-center gap-6">
                    <span className="inline-flex items-center gap-2 text-[#5E7361]">
                      <span className="w-3 h-0.5 bg-[#5E7361]" />
                      Expanded Rate (95% CI)
                    </span>
                    <span className="inline-flex items-center gap-2 text-[#171717]">
                      <span className="w-3 h-0.5 bg-[#171717]" />
                      Official Rate (95% CI)
                    </span>
                  </div>
                  <span className="text-[#6E6D66]">
                    Hover any quarter to inspect
                  </span>
                </div>

                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto overflow-visible"
                >
                  {[20, 25, 30, 35, 40, 45, 50].map((tick) => (
                    <g key={tick}>
                      <line
                        x1={pad.left}
                        y1={yAt(tick)}
                        x2={W - pad.right}
                        y2={yAt(tick)}
                        stroke="#171717"
                        strokeOpacity="0.08"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={pad.left - 8}
                        y={yAt(tick) + 3}
                        textAnchor="end"
                        className="font-mono text-[10px] fill-[#6E6D66]"
                      >
                        {tick}%
                      </text>
                    </g>
                  ))}

                  {/* Year ticks */}
                  {nData.map((d, i) =>
                    d.Qtr === 1 ? (
                      <text
                        key={d.period}
                        x={xAt(i)}
                        y={H - 12}
                        textAnchor="middle"
                        className="font-mono text-[10px] fill-[#6E6D66]"
                      >
                        {d.Year}
                      </text>
                    ) : null
                  )}

                  {/* COVID-19 2020Q2 Annotation */}
                  {covidIdx >= 0 && (
                    <g>
                      <line
                        x1={xAt(covidIdx)}
                        y1={pad.top}
                        x2={xAt(covidIdx)}
                        y2={H - pad.bottom}
                        stroke="#B9A88C"
                        strokeDasharray="2 2"
                      />
                      <text
                        x={xAt(covidIdx) + 4}
                        y={pad.top + 10}
                        className="font-mono text-[9px] fill-[#6E6D66]"
                      >
                        2020Q2 Lockdown
                      </text>
                    </g>
                  )}

                  {/* 95% CI Bands */}
                  <polygon points={expandedCI} fill="#89978A" fillOpacity="0.22" />
                  <polygon points={officialCI} fill="#171717" fillOpacity="0.1" />

                  {/* Lines */}
                  <polyline
                    points={expandedLine}
                    fill="none"
                    stroke="#5E7361"
                    strokeWidth="2"
                  />
                  <polyline
                    points={officialLine}
                    fill="none"
                    stroke="#171717"
                    strokeWidth="2"
                  />

                  {/* Peak Marker 2021Q4 */}
                  {peakIdx >= 0 && (
                    <circle
                      cx={xAt(peakIdx)}
                      cy={yAt(nData[peakIdx].official_rate)}
                      r="4"
                      fill="#171717"
                    />
                  )}

                  {/* Scrub Overlay */}
                  {nData.map((d, i) => (
                    <rect
                      key={d.period}
                      x={xAt(i) - 8}
                      y={pad.top}
                      width="16"
                      height={H - pad.top - pad.bottom}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredQtr(i)}
                    />
                  ))}

                  {/* Active Scrub Cursor */}
                  <line
                    x1={xAt(hoveredQtr)}
                    y1={pad.top}
                    x2={xAt(hoveredQtr)}
                    y2={H - pad.bottom}
                    stroke="#5E7361"
                    strokeOpacity="0.45"
                  />
                  <circle
                    cx={xAt(hoveredQtr)}
                    cy={yAt(activePoint.official_rate)}
                    r="4.5"
                    fill="#171717"
                    stroke="#F5F2EA"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={xAt(hoveredQtr)}
                    cy={yAt(activePoint.expanded_rate)}
                    r="4.5"
                    fill="#5E7361"
                    stroke="#F5F2EA"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Live Quarter Readout */}
                <div className="mt-4 pt-4 border-t border-[#171717]/10 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                  <span className="text-[#171717] font-semibold">
                    {activePoint.period} (n = {activePoint.n_obs.toLocaleString()})
                  </span>
                  <div className="flex flex-wrap gap-5">
                    <span>
                      Official: <strong>{activePoint.official_rate.toFixed(2)}%</strong>{" "}
                      <span className="text-[#6E6D66]">
                        (±{(activePoint.official_rate_se * 1.96).toFixed(2)})
                      </span>
                    </span>
                    <span className="text-[#5E7361]">
                      Expanded: <strong>{activePoint.expanded_rate.toFixed(2)}%</strong>
                    </span>
                    <span className="text-[#6E6D66]">
                      Absorption: <strong>{activePoint.absorption_rate.toFixed(2)}%</strong>
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2 text-sm text-[#4B4A45] list-disc pl-5">
                  {analysis.sections[0].key_findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </Reveal>
            </section>

            {/* Section 2: Provincial Disparities */}
            <section id="provincial_inequality" className="scroll-mt-28 mb-20">
              <Reveal>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.sections[1].title}
                </h2>
                <p className="text-[16px] leading-[1.75] text-[#262624] mb-6">
                  {analysis.sections[1].summary}
                </p>

                <div className="flex flex-wrap gap-6 pb-3 mb-6 border-b border-[#171717]/15">
                  {(
                    [
                      ["official_rate_end", "Official Rate (2024Q4)"],
                      ["expanded_rate_end", "Expanded Rate (2024Q4)"],
                      ["absorption_rate_end", "Absorption Rate (2024Q4)"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setProvMetric(key)}
                      className={`pb-2 -mb-[13px] text-xs font-mono transition-colors cursor-pointer border-b-2 ${
                        provMetric === key
                          ? "text-[#171717] border-[#5E7361] font-medium"
                          : "text-[#6E6D66] border-transparent hover:text-[#171717]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  {[...provincialData.comparison]
                    .sort((a, b) => b[provMetric] - a[provMetric])
                    .map((p) => {
                      const val = p[provMetric];
                      return (
                        <div key={p.province} className="space-y-1.5">
                          <div className="flex justify-between items-baseline text-sm">
                            <span className="font-medium text-[#171717]">
                              {p.province}
                            </span>
                            <div className="font-mono text-xs flex items-center gap-4">
                              <span className="text-[#6E6D66]">
                                2015Q1: {p.official_rate_start.toFixed(1)}%
                              </span>
                              <span className="text-[#5E7361] font-semibold">
                                {val.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                          <div className="h-[3px] bg-[#171717]/10 overflow-hidden">
                            <div
                              className="h-full bg-[#5E7361] transition-all duration-500"
                              style={{ width: `${Math.min(val * 1.6, 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </Reveal>
            </section>

            {/* Section 3: Youth & NEET */}
            <section id="youth_neet_crisis" className="scroll-mt-28 mb-20">
              <Reveal>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.sections[2].title}
                </h2>
                <p className="text-[16px] leading-[1.75] text-[#262624] mb-6">
                  {analysis.sections[2].summary}
                </p>

                <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#171717]/15">
                  <div className="flex gap-6">
                    {(["15-24", "15-34"] as const).map((band) => (
                      <button
                        key={band}
                        onClick={() => setYouthBand(band)}
                        className={`pb-2 -mb-[13px] text-xs font-mono cursor-pointer border-b-2 ${
                          youthBand === band
                            ? "text-[#171717] border-[#5E7361] font-medium"
                            : "text-[#6E6D66] border-transparent hover:text-[#171717]"
                        }`}
                      >
                        Ages {band}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-[#5E7361]">
                    2024Q4 Official:{" "}
                    {ySeries[ySeries.length - 1].official_rate.toFixed(2)}% · NEET:{" "}
                    {ySeries[ySeries.length - 1].neet_share.toFixed(2)}%
                  </span>
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  {[20, 35, 50, 65].map((tick) => (
                    <g key={tick}>
                      <line
                        x1={pad.left}
                        y1={yYouth(tick)}
                        x2={W - pad.right}
                        y2={yYouth(tick)}
                        stroke="#171717"
                        strokeOpacity="0.08"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={pad.left - 8}
                        y={yYouth(tick) + 3}
                        textAnchor="end"
                        className="font-mono text-[10px] fill-[#6E6D66]"
                      >
                        {tick}%
                      </text>
                    </g>
                  ))}
                  <polyline
                    points={youthOfficialLine}
                    fill="none"
                    stroke="#171717"
                    strokeWidth="2"
                  />
                  <polyline
                    points={youthNeetLine}
                    fill="none"
                    stroke="#5E7361"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                </svg>

                <ul className="mt-5 space-y-2 text-sm text-[#4B4A45] list-disc pl-5">
                  {analysis.sections[2].key_findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </Reveal>
            </section>

            {/* Section 4: Education Premium */}
            <section id="education_premium" className="scroll-mt-28 mb-20">
              <Reveal>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.sections[3].title}
                </h2>
                <p className="text-[16px] leading-[1.75] text-[#262624] mb-8">
                  {analysis.sections[3].summary}
                </p>

                <div className="divide-y divide-[#171717]/10 border-y border-[#171717]/10">
                  {educationData.latest_ranking.map((row) => (
                    <div
                      key={row.Education_Status_label}
                      className="py-3.5 grid grid-cols-12 gap-3 items-baseline text-sm"
                    >
                      <span className="col-span-6 text-[#171717] font-medium">
                        {row.Education_Status_label}
                      </span>
                      <span className="col-span-3 text-right font-mono text-xs text-[#171717]">
                        Unemp: {row.official_rate.toFixed(2)}%
                      </span>
                      <span className="col-span-3 text-right font-mono text-xs text-[#5E7361]">
                        Absorb: {row.absorption_rate.toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </section>

            {/* Section 5: Spatial Divide */}
            <section id="spatial_divide" className="scroll-mt-28 mb-20">
              <Reveal>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-3">
                  {analysis.sections[4].title}
                </h2>
                <p className="text-[16px] leading-[1.75] text-[#262624] mb-6">
                  {analysis.sections[4].summary}
                </p>
                <ul className="space-y-2 text-sm text-[#4B4A45] list-disc pl-5">
                  {analysis.sections[4].key_findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </Reveal>
            </section>

            <ResearchVideoSection
              video={RESEARCH_VIDEOS.beneathHeadline}
              order="02"
            />

            {/* Methodology & Citation */}
            <section id="citation" className="scroll-mt-28 pt-8 border-t border-[#171717]/15">
              <h2 className="font-serif text-2xl text-[#171717] mb-4">
                Methodology &amp; Caveats
              </h2>
              <p className="text-sm text-[#4B4A45] leading-relaxed mb-4">
                {analysis.metadata.methodology.standard_errors}
              </p>
              <ul className="space-y-1.5 text-xs text-[#6E6D66] list-disc pl-5 mb-8">
                {analysis.metadata.methodology.caveats.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>

              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[#6E6D66]">
                  Citation
                </span>
                <button
                  onClick={handleCopy}
                  className="font-mono text-xs text-[#5E7361] hover:underline cursor-pointer"
                >
                  {copied ? "Copied BibTeX" : "Copy BibTeX"}
                </button>
              </div>
              <pre className="font-mono text-xs text-[#262624] bg-[#171717]/[0.03] border-l-2 border-[#5E7361] p-5 overflow-x-auto leading-relaxed">
                {bibtex}
              </pre>

              <div className="mt-10 font-mono text-xs uppercase tracking-wider">
                <Link href="/publications" className="text-[#5E7361] hover:underline">
                  View Publications &amp; Research Notes →
                </Link>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
