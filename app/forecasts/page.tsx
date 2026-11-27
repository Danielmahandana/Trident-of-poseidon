import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Forecasts — Labour Market Intelligence Lab",
  description:
    "No labour-market forecasts have been published by the lab yet.",
};

export default function ForecastsPage() {
  return (
    <section className="bg-[#F5F2EA] text-[#171717] pt-36 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          FORECASTS · NO RELEASES
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          No forecasts have been published yet.
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-8">
          The current publication is a retrospective, descriptive analysis of
          observed labour-market data through 2024Q4. It does not project
          future outcomes.
        </p>
        <Link
          href="/publications"
          className="font-mono text-xs uppercase tracking-widest text-[#5E7361] hover:underline"
        >
          Read the published research →
        </Link>
      </div>
    </section>
  );
}
