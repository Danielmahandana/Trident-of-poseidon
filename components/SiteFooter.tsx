import React from "react";
import Link from "next/link";
import { TridentMark } from "./TridentMark";

export function SiteFooter() {
  return (
    <footer className="relative bg-[#171717] text-[#F5F2EA] pt-20 pb-14 overflow-hidden">
      {/* Footer Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/footer.jpeg')" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#171717]/88 via-[#171717]/78 to-[#171717]/92"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10">
        <div className="max-w-xl mb-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#89978A] mb-3">
            RESEARCH NOTES &amp; RELEASES
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl tracking-tight text-[#F5F2EA] mb-4">
            Receive working papers, benchmark releases, and observatory notes.
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 max-w-md mt-6">
            <input
              type="email"
              placeholder="researcher@institution.org"
              aria-label="Email address for research notes"
              className="w-full sm:flex-1 bg-transparent border-b border-[#F5F2EA]/30 text-[#F5F2EA] placeholder:text-[#A4A39A] px-1 py-2 text-sm focus:outline-none focus:border-[#89978A] transition-colors"
            />
            <button
              type="button"
              className="text-[#F5F2EA] font-mono text-xs uppercase tracking-widest pb-1.5 border-b border-[#89978A] hover:text-[#89978A] transition-colors cursor-pointer shrink-0"
            >
              Subscribe →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-10 border-t border-[#F5F2EA]/12 text-xs">
          <div>
            <p className="font-mono uppercase tracking-widest text-[#89978A] mb-4">
              Investigations
            </p>
            <ul className="space-y-2.5 text-[#F5F2EA]/75">
              <li>
                <Link href="/research" className="hover:text-white transition-colors">
                  01 · Research
                </Link>
              </li>
              <li>
                <Link href="/publications" className="hover:text-white transition-colors">
                  02 · Publications
                </Link>
              </li>
              <li>
                <Link href="/forecasts" className="hover:text-white transition-colors">
                  06 · Forecasts
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-mono uppercase tracking-widest text-[#89978A] mb-4">
              Systems
            </p>
            <ul className="space-y-2.5 text-[#F5F2EA]/75">
              <li>
                <Link href="/models" className="hover:text-white transition-colors">
                  03 · Models
                </Link>
              </li>
              <li>
                <Link href="/data" className="hover:text-white transition-colors">
                  04 · Data
                </Link>
              </li>
              <li>
                <Link href="/playground" className="hover:text-white transition-colors">
                  05 · Playground
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-mono uppercase tracking-widest text-[#89978A] mb-4">
              Rigour
            </p>
            <ul className="space-y-2.5 text-[#F5F2EA]/75">
              <li>
                <Link href="/methods" className="hover:text-white transition-colors">
                  07 · Methods
                </Link>
              </li>
              <li className="font-mono text-[11px] text-[#A4A39A]">
                data/evals.json
              </li>
              <li className="font-mono text-[11px] text-[#A4A39A]">
                data/progress.json
              </li>
            </ul>
          </div>
          <div>
            <p className="font-mono uppercase tracking-widest text-[#89978A] mb-4">
              Institution
            </p>
            <p className="text-[#F5F2EA]/70 leading-relaxed">
              Labour Market Intelligence Lab · merSETA. Researching the
              evolution of work, skills and industry.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-[#F5F2EA]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-[#A4A39A]">
          <div className="flex items-center gap-2.5">
            <TridentMark className="w-4 h-4 text-[#F5F2EA]/80" />
            <span>LABOUR MARKET INTELLIGENCE LAB · merSETA</span>
          </div>
          <span>RESEARCH · MODELLING · FORECASTING</span>
        </div>
      </div>
    </footer>
  );
}
