import React from "react";
import { PlaygroundInstrument } from "@/components/PlaygroundInstrument";

export const metadata = {
  title: "05 Playground — Labour Market Intelligence Lab",
  description:
    "Interactive scenario simulator and forecast explorer for South African labour market intelligence.",
};

export default function PlaygroundPage() {
  return (
    <div className="bg-[#F5F2EA] text-[#171717] pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          05 / PLAYGROUND
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          Interactive experiments &amp; scenario simulator.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-14">
          Adjust assumptions, forecasting horizons, and technology diffusion
          rates to observe how projected skill demand and confidence intervals
          evolve across industrial sectors.
        </p>

        <PlaygroundInstrument />
      </div>
    </div>
  );
}
