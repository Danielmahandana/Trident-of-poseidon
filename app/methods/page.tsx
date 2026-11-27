import React from "react";
import Link from "next/link";
import analysis from "@/web_data/research_analysis.json";
import {
  HalftoneLandscapeIllustration,
  SteppedStrataIllustration,
} from "@/components/ScientificMotifs";

export const metadata = {
  title: "07 Methods — Labour Market Intelligence Lab",
  description:
    "Statistical methods, rate definitions, Taylor-linearised standard errors, and microdata caveats.",
};

export default function MethodsPage() {
  const m = analysis.metadata.methodology;
  const definitions = [
    { label: "Official Unemployment Rate", formula: m.official_rate },
    { label: "Expanded Unemployment Rate", formula: m.expanded_rate },
    { label: "Labour Force Participation Rate", formula: m.participation_rate },
    { label: "Absorption Rate", formula: m.absorption_rate },
  ];

  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Left TOC */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-5">
              METHODS · CONTENTS
            </p>
            <nav className="space-y-3 text-sm text-[#6E6D66]">
              <a href="#definitions" className="block hover:text-[#171717]">
                Rate Definitions
              </a>
              <a href="#estimator" className="block hover:text-[#171717]">
                Standard Errors &amp; Estimator
              </a>
              <a href="#limitations" className="block hover:text-[#171717]">
                Limitations &amp; Caveats
              </a>
            </nav>
          </aside>

          {/* Main Editorial Column */}
          <article className="lg:col-span-9 max-w-[740px]">
            <header className="mb-12">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-4">
                07 / METHODS &amp; REPRODUCIBILITY
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.08] text-[#171717] mb-5">
                Statistical methodology, estimators &amp; caveats.
              </h1>
              <p className="text-base text-[#6E6D66] leading-relaxed">
                Exact definitions and variance estimation protocols used across
                our {analysis.metadata.coverage} microdata pipeline.
              </p>
            </header>

            <div className="py-5 border-y border-[#171717]/12 mb-14">
              <HalftoneLandscapeIllustration className="w-full h-44" />
            </div>

            <section id="definitions" className="scroll-mt-28 mb-16">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-6">
                Labour Market Indicator Definitions
              </h2>
              <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
                {definitions.map((d) => (
                  <div key={d.label} className="py-5">
                    <h3 className="font-medium text-sm text-[#171717] mb-1.5">
                      {d.label}
                    </h3>
                    <code className="font-mono text-xs text-[#5E7361] block">
                      {d.formula}
                    </code>
                  </div>
                ))}
              </div>
            </section>

            <section id="estimator" className="scroll-mt-28 mb-16">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-4">
                Variance &amp; Confidence Interval Estimation
              </h2>
              <p className="text-[16px] leading-[1.75] text-[#262624]">
                {m.standard_errors}
              </p>
            </section>

            <section id="limitations" className="scroll-mt-28 mb-14">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-4">
                Limitations &amp; Microdata Caveats
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-[#4B4A45] list-disc pl-5 leading-relaxed">
                {m.caveats.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>

            <div className="mt-10 mb-12 font-mono text-xs uppercase tracking-wider">
              <Link href="/research" className="text-[#5E7361] hover:underline">
                Return to Research Studies →
              </Link>
            </div>

            <SteppedStrataIllustration className="w-full h-20" />
          </article>
        </div>
      </div>
    </div>
  );
}
