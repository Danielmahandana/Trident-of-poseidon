import React from "react";
import {
  HalftoneLandscapeIllustration,
  SteppedStrataIllustration,
} from "@/components/ScientificMotifs";

export const metadata = {
  title: "07 Methods — Labour Market Intelligence Lab",
  description:
    "Research methodology, statistical methods, evaluation protocols, reproducibility, and limitations.",
};

const SECTIONS = [
  {
    num: "M.01",
    title: "Modelling Methodology",
    body: "We represent occupations as continuous distributions over 18,400 task primitives rather than static title strings. Skill transitions are modelled as directed weighted graphs conditioned on NQF/EQF certification overlap.",
  },
  {
    num: "M.02",
    title: "Evaluation Protocols",
    body: "All forecasting checkpoints are evaluated on strictly proper scoring rules (mean log score and expected calibration error) against held-out regional labour releases occurring strictly after each model's knowledge cutoff.",
  },
  {
    num: "M.03",
    title: "Reproducibility & Data Versioning",
    body: "Every published figure and benchmark table on this platform is rendered directly from versioned JSON artifacts in the lab repository, linking each visual directly to its underlying evaluation run ID.",
  },
  {
    num: "M.04",
    title: "Limitations & Assumptions",
    body: "Online vacancy corpora under-represent informal-sector apprenticeships and micro-enterprises. We explicitly document spatial smoothing errors and language biases alongside every model release.",
  },
];

export default function MethodsPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          07 / METHODS
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          Methodology, evaluation protocols &amp; reproducibility.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-12">
          Transparency about how signals become evidence—including our
          statistical foundations, scoring rules, and known limitations.
        </p>

        <div className="py-6 border-y border-[#171717]/12 mb-14">
          <HalftoneLandscapeIllustration className="w-full h-48" />
          <p className="font-mono text-[11px] text-[#6E6D66] mt-3">
            Fig. M1 — Live halftone elevation field: ink points encode baseline
            occupational density; sage ridge tracks emerging task-shift
            gradients.
          </p>
        </div>

        <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
          {SECTIONS.map((s) => (
            <div
              key={s.num}
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <span className="md:col-span-2 font-mono text-xs text-[#5E7361]">
                {s.num}
              </span>
              <h2 className="md:col-span-4 font-serif text-2xl text-[#171717]">
                {s.title}
              </h2>
              <p className="md:col-span-6 text-sm text-[#6E6D66] leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <SteppedStrataIllustration className="w-full h-20" />
        </div>
      </div>
    </div>
  );
}
