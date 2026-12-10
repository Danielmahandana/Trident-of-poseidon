import React from "react";
import Link from "next/link";
import labConfig from "@/data/lab-config.json";
import { ArchitecturalArrow } from "@/components/TridentMark";
import { StippleVortexCanvas } from "@/components/StippleVortexCanvas";
import {
  SkillsEcosystemMotif,
  FutureHorizonMotif,
  ResearchInstrumentMotif,
} from "@/components/ScientificMotifs";
import { Reveal } from "@/components/Reveal";
import { EnvironmentsDatasetsSection } from "@/components/EnvironmentsDatasetsSection";
import { ModelsAndForecasterSection } from "@/components/ModelsAndForecasterSection";

const DIRECTORY = [
  {
    num: "01",
    title: "Research",
    href: "/research",
    desc: "The lab's first published analysis of South African labour-market dynamics",
  },
  {
    num: "02",
    title: "Publications",
    href: "/publications",
    desc: "Explore six animated charts, findings and their interpretation",
  },
  {
    num: "03",
    title: "Forecasts",
    href: "/forecasts",
    desc: "Live SARIMA, SARIMAX & Macro Ensemble projections through 2029 (anchored 2026Q2)",
  },
  {
    num: "04",
    title: "Models",
    href: "/models",
    desc: "Saved forecasting models, evaluations and bidirectional projections",
  },
  {
    num: "05",
    title: "Evaluations",
    href: "/evals",
    desc: "Clean-CAPI out-of-sample RMSE benchmarks and QLFS survey noise floors",
  },
  {
    num: "06",
    title: "Data",
    href: "/data",
    desc: "Source, definitions, statistical approach and Supabase dataset registry",
  },
  {
    num: "07",
    title: "Playground",
    href: "/playground",
    desc: "Interactive forward forecasting and backward hindcasting instrument",
  },
  {
    num: "08",
    title: "Methods",
    href: "/methods",
    desc: "Indicator definitions, estimation notes and caveats",
  },
];

export default function Home() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717]">
      {/* Hero Section: Engraving Bridge Background + Bottom Stipple Horizon */}
      <section className="relative min-h-[94vh] flex flex-col justify-between bg-[#171717] text-[#F5F2EA] pt-28 sm:pt-36 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.01]"
          style={{ backgroundImage: "url('/bg.jpeg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#171717]/80 via-[#171717]/55 to-[#171717]/35"
          aria-hidden="true"
        />

        <div className="max-w-4xl mx-auto px-6 sm:px-10 text-center relative z-10 my-auto pb-6">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#89978A] mb-5">
            {labConfig.releaseTag} · {labConfig.institution}
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[1.06] text-[#F5F2EA] mb-6">
            {labConfig.tagline}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-[#F5F2EA]/85 max-w-2xl mx-auto leading-relaxed mb-10">
            {labConfig.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-8 mb-6">
            <Link
              href="/forecasts"
              className="inline-flex items-center gap-2.5 text-[#F5F2EA] pb-1.5 border-b border-[#89978A] text-xs font-mono uppercase tracking-widest hover:text-[#89978A] transition-colors"
            >
              Live Forecasts
              <ArchitecturalArrow className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-2.5 text-[#F5F2EA]/85 pb-1.5 border-b border-[#F5F2EA]/35 text-xs font-mono uppercase tracking-widest hover:text-white hover:border-white transition-colors"
            >
              Explore Research
            </Link>
            <Link
              href="/data"
              className="inline-flex items-center gap-2.5 text-[#F5F2EA]/80 pb-1.5 border-b border-[#F5F2EA]/30 text-xs font-mono uppercase tracking-widest hover:text-white hover:border-white transition-colors"
            >
              Data &amp; Methods
            </Link>
            <Link
              href="/publications"
              className="inline-flex items-center gap-2.5 text-[#F5F2EA]/80 pb-1.5 border-b border-[#F5F2EA]/30 text-xs font-mono uppercase tracking-widest hover:text-white hover:border-white transition-colors"
            >
              Read the Analysis
            </Link>
          </div>
        </div>

        {/* Stipple Horizon anchored cleanly at the bottom of the hero */}
        <StippleVortexCanvas />
      </section>

      {/* Observatory Telemetry Strip */}
      <section className="bg-[#F5F2EA] py-16 sm:py-20 border-b border-[#171717]/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-0 md:divide-x divide-[#171717]/12">
              {labConfig.telemetry.map((item) => (
                <div
                  key={item.label}
                  className="md:px-10 first:md:pl-0 last:md:pr-0 text-center"
                >
                  <div className="font-serif text-4xl sm:text-5xl text-[#171717] tracking-tight mb-3">
                    {item.value}
                  </div>
                  <div className="w-10 h-[2px] bg-[#5E7361] mx-auto mb-3" />
                  <p className="text-xs text-[#6E6D66] max-w-[230px] mx-auto leading-relaxed">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Three Recurring Visual Motifs & Pillars */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
              RESEARCH · DATA · METHODS
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-[#171717] max-w-2xl mb-16">
              Evidence on South Africa&apos;s changing labour market.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {labConfig.pillars.map((pillar, idx) => (
              <Reveal key={pillar.code} delay={idx * 90}>
                <div className="pt-6 border-t border-[#171717]/15 flex flex-col justify-between h-full">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[#5E7361] block mb-4">
                      {pillar.code}
                    </span>
                    <div className="mb-5 opacity-90">
                      {idx === 0 && <SkillsEcosystemMotif className="w-full h-32" />}
                      {idx === 1 && <FutureHorizonMotif className="w-full h-32" />}
                      {idx === 2 && (
                        <ResearchInstrumentMotif className="w-full h-32" />
                      )}
                    </div>
                    <h3 className="font-serif text-2xl text-[#171717] mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#6E6D66] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Editorial Index */}
          <Reveal delay={160}>
            <div className="mt-24 pt-14 border-t border-[#171717]/15">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#6E6D66] mb-8">
                LAB DIRECTORY · 01 — 08
              </p>
              <div className="divide-y divide-[#171717]/10 border-y border-[#171717]/10">
                {DIRECTORY.map((item) => (
                  <Link
                    key={item.num}
                    href={item.href}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline group transition-colors hover:bg-[#171717]/[0.02]"
                  >
                    <span className="sm:col-span-1 font-mono text-xs text-[#5E7361]">
                      {item.num}
                    </span>
                    <span className="sm:col-span-3 font-serif text-xl sm:text-2xl text-[#171717] group-hover:text-[#5E7361] transition-colors">
                      {item.title}
                    </span>
                    <span className="sm:col-span-7 text-sm text-[#6E6D66]">
                      {item.desc}
                    </span>
                    <span className="sm:col-span-1 text-right font-mono text-xs text-[#6E6D66] group-hover:text-[#171717] transition-colors">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Environments & Supabase Dataset Upload Registry */}
      <EnvironmentsDatasetsSection />

      {/* Saved Models & Forward/Backward Forecaster */}
      <ModelsAndForecasterSection />
    </div>
  );
}
