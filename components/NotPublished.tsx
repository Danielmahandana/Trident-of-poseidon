import React from "react";
import Link from "next/link";

export function NotPublished({
  section,
  title,
}: {
  section: string;
  title: string;
}) {
  return (
    <section className="bg-[#F5F2EA] text-[#171717] pt-36 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
          {section} · NO RELEASES
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight max-w-3xl mb-6">
          {title}
        </h1>
        <p className="text-base text-[#6E6D66] max-w-2xl leading-relaxed mb-8">
          This section has no published results yet. We have removed
          unverified sample content; future releases will be added when
          supported by documented data and methods.
        </p>
        <Link
          href="/publications"
          className="font-mono text-xs uppercase tracking-widest text-[#5E7361] hover:underline"
        >
          Explore the published analysis →
        </Link>
      </div>
    </section>
  );
}
