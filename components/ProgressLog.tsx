"use client";

import React, { useState } from "react";
import progressData from "@/data/progress.json";

const CATEGORIES = ["All", "Eval", "Model", "Dataset", "Field Note"] as const;

export function ProgressLog() {
  const [filter, setFilter] = useState<string>("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    progressData.entries[0]?.id ?? null
  );

  const filtered =
    filter === "All"
      ? progressData.entries
      : progressData.entries.filter((e) => e.category === filter);

  return (
    <section
      id="progress"
      className="relative bg-[#FAF8F4] text-[#0D1B2A] py-20 sm:py-28 border-t border-[#0A369D]/10"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#0A369D] mb-3">
              04 / CONTINUOUS LAB LOG
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-[#0D1B2A]">
              Research Progress &amp; Field Notes
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-mono transition-all duration-200 cursor-pointer border ${
                  filter === cat
                    ? "bg-[#0D1B2A] text-[#FAF8F4] border-[#0D1B2A]"
                    : "bg-transparent text-[#4B5563] border-[#0D1B2A]/15 hover:border-[#0D1B2A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Chronological Editorial Stream */}
        <div className="divide-y divide-[#0A369D]/12 border-y border-[#0A369D]/12">
          {filtered.map((entry) => {
            const isOpen = expandedId === entry.id;
            return (
              <article
                key={entry.id}
                className="py-6 sm:py-7 transition-colors duration-200 hover:bg-[#F2E9D8]/35 px-3 -mx-3"
              >
                <button
                  onClick={() => setExpandedId(isOpen ? null : entry.id)}
                  className="w-full text-left grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline cursor-pointer"
                >
                  <div className="md:col-span-3 flex items-center gap-3 font-mono text-xs text-[#6B7280]">
                    <span>{entry.date}</span>
                    <span className="text-[#0A369D] bg-[#0A369D]/8 px-2 py-0.5">
                      {entry.category}
                    </span>
                  </div>

                  <div className="md:col-span-7">
                    <h3 className="text-base sm:text-lg font-medium text-[#0D1B2A] leading-snug">
                      {entry.title}
                    </h3>
                    <p className="text-sm text-[#4B5563] mt-1.5 leading-relaxed">
                      {entry.summary}
                    </p>
                  </div>

                  <div className="md:col-span-2 flex md:justify-end items-center gap-3 font-mono text-xs">
                    <span className="text-[#1B5E63] font-medium">
                      {entry.delta}
                    </span>
                    <span className="text-[#0A369D]">
                      {isOpen ? "−" : "+"}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-4 md:pl-[25%] pr-4">
                    <div className="border-l-2 border-[#0A369D] pl-4 py-1 text-xs sm:text-sm text-[#374151] leading-relaxed">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#0A369D] block mb-1">
                        {entry.runId} · Technical Note
                      </span>
                      {entry.details}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
