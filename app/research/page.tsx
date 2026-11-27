import React from "react";
import Link from "next/link";
import { SkillsEcosystemMotif } from "@/components/ScientificMotifs";

export const metadata = {
  title: "01 Research — Labour Market Intelligence Lab",
  description:
    "Areas of investigation, research programmes, and working hypotheses on South Africa's evolving workforce.",
};

const PROGRAMMES = [
  {
    code: "PRG-01",
    title: "Occupational Evolution & Task Unbundling",
    question:
      "How do technological shifts alter underlying task bundles 9–18 months before formal occupational taxonomies rename roles?",
    status: "Active investigation",
  },
  {
    code: "PRG-02",
    title: "Industrial Transition & Grid Skills",
    question:
      "Where do regional artisan and engineering bottlenecks emerge during energy-grid, automotive, and manufacturing transitions?",
    status: "Active investigation",
  },
  {
    code: "PRG-03",
    title: "Calibrated Labour Forecasting",
    question:
      "Can post-trained forecasting models outperform classical econometric baselines under strict proper scoring rules?",
    status: "Benchmarking",
  },
];

export default function ResearchPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          01 / RESEARCH
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          Areas of investigation &amp; working hypotheses.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-12">
          Our research programmes study how industries evolve, how skills
          recombine across adjacent occupations, and how early signals can be
          turned into reliable institutional evidence.
        </p>

        <div className="py-6 border-y border-[#171717]/12 mb-16">
          <SkillsEcosystemMotif className="w-full h-44" />
          <p className="font-mono text-[11px] text-[#6E6D66] mt-2">
            Fig. R1 — Branching skills ecosystem: ink nodes represent baseline
            occupational primitives; sage nodes mark emerging cross-sector
            signals.
          </p>
        </div>

        <div className="divide-y divide-[#171717]/12">
          {PROGRAMMES.map((p) => (
            <div
              key={p.code}
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <span className="md:col-span-2 font-mono text-xs text-[#5E7361]">
                {p.code}
              </span>
              <div className="md:col-span-7">
                <h2 className="font-serif text-2xl text-[#171717] mb-2">
                  {p.title}
                </h2>
                <p className="text-sm text-[#6E6D66] leading-relaxed">
                  {p.question}
                </p>
              </div>
              <span className="md:col-span-3 md:text-right font-mono text-xs text-[#6E6D66]">
                {p.status}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-[#171717]/12 flex gap-8 font-mono text-xs uppercase tracking-wider">
          <Link href="/publications" className="text-[#5E7361] hover:underline">
            Read Publications &amp; Research Notes →
          </Link>
          <Link href="/models" className="text-[#171717] hover:underline">
            Inspect Models →
          </Link>
        </div>
      </div>
    </div>
  );
}
