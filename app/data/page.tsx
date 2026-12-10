import React from "react";
import Link from "next/link";
import dataIndex from "@/web_data/index.json";
import analysis from "@/web_data/research_analysis.json";
import { ResearchInstrumentMotif } from "@/components/ScientificMotifs";
import { EnvironmentsDatasetsSection } from "@/components/EnvironmentsDatasetsSection";

export const metadata = {
  title: "04 Data — Labour Market Intelligence Lab",
  description:
    "Data catalogue, Stats SA LMDSA / QLFS microdata manifest, and provenance documentation.",
};

export default function DataPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-28">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Left TOC */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66] mb-5">
              DATA · CONTENTS
            </p>
            <nav className="space-y-3 text-sm text-[#6E6D66]">
              <a href="#overview" className="block hover:text-[#171717]">
                Overview &amp; Provenance
              </a>
              <a href="#manifest" className="block hover:text-[#171717]">
                Dataset Manifest ({dataIndex.files.length})
              </a>
              <a href="#caveats" className="block hover:text-[#171717]">
                Microdata Caveats
              </a>
            </nav>
          </aside>

          {/* Main Editorial Column */}
          <article className="lg:col-span-9 max-w-[740px]">
            <header id="overview" className="scroll-mt-28 mb-12">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-4">
                04 / RESEARCH DATA · {analysis.metadata.coverage}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.08] text-[#171717] mb-5">
                Data catalogue, provenance &amp; microdata manifest.
              </h1>
              <p className="text-base text-[#6E6D66] leading-relaxed">
                {analysis.metadata.source}. Generated from{" "}
                <code className="font-mono text-xs text-[#171717]">
                  {dataIndex.generated_from}
                </code>{" "}
                and versioned directly inside{" "}
                <code className="font-mono text-xs text-[#171717]">
                  web_data/
                </code>
                .
              </p>
            </header>

            <div className="py-5 border-y border-[#171717]/12 mb-14">
              <ResearchInstrumentMotif className="w-full h-40" />
            </div>

            <section id="manifest" className="scroll-mt-28 mb-16">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-6">
                Dataset Manifest
              </h2>
              <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
                {dataIndex.files.map((item, idx) => (
                  <div
                    key={item.file}
                    className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 items-baseline text-sm"
                  >
                    <span className="sm:col-span-1 font-mono text-xs text-[#5E7361]">
                      0{idx + 1}
                    </span>
                    <span className="sm:col-span-7 font-mono text-xs sm:text-sm text-[#171717]">
                      web_data/{item.file}
                    </span>
                    <span className="sm:col-span-4 sm:text-right font-mono text-xs text-[#6E6D66]">
                      {item.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section id="caveats" className="scroll-mt-28">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-4">
                Data Quality &amp; Caveats
              </h2>
              <ul className="space-y-3 text-sm sm:text-base text-[#4B4A45] list-disc pl-5 mb-10 leading-relaxed">
                {analysis.metadata.methodology.caveats.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
              <Link
                href="/methods"
                className="font-mono text-xs uppercase tracking-wider text-[#5E7361] hover:underline"
              >
                Read Statistical Methods &amp; Formulas →
              </Link>
            </section>
          </article>
        </div>
      </div>
      <EnvironmentsDatasetsSection />
    </div>
  );
}
