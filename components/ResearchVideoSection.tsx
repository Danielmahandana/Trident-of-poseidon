"use client";

import React, { useEffect, useRef, useState } from "react";
import { Reveal } from "./Reveal";

export const RESEARCH_VIDEOS = {
  labourDynamics: {
    id: "video_labour_dynamics",
    title: "South Africa Labour Dynamics",
    coverage: "2015–2027",
    src: "/videos/sa_labour_dynamics_2015_2027.mp4",
  },
  beneathHeadline: {
    id: "video_beneath_headline",
    title: "South Africa Beneath the Headline",
    coverage: "2015–2027",
    src: "/videos/sa_beneath_the_headline_2015_2027.mp4",
  },
} as const;

type ResearchVideoContent =
  (typeof RESEARCH_VIDEOS)[keyof typeof RESEARCH_VIDEOS];

function ResearchVideo({
  title,
  coverage,
  src,
}: ResearchVideoContent) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().then(
            () => setAutoplayBlocked(false),
            () => setAutoplayBlocked(true)
          );
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(container);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <div ref={containerRef} className="min-w-0">
      <video
        ref={videoRef}
        className="block w-full aspect-video bg-[#171717]"
        src={src}
        controls
        muted
        playsInline
        preload="metadata"
        aria-label={`${title}, ${coverage}`}
      />
      {autoplayBlocked && (
        <p className="mt-2 text-xs text-[#6E6D66]">
          Select play to start this video.
        </p>
      )}
      <h3 className="mt-4 font-serif text-xl text-[#171717]">{title}</h3>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#6E6D66]">
        {coverage}
      </p>
    </div>
  );
}

export function ResearchVideoSection({
  video,
  order,
}: {
  video: ResearchVideoContent;
  order: "01" | "02";
}) {
  return (
    <section
      id={video.id}
      className="scroll-mt-28 mb-20 border-y border-[#171717]/15 py-8"
    >
      <Reveal>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5E7361] mb-3">
          RESEARCH · VIDEO BRIEFING {order}
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mb-6">
          {video.title}
        </h2>
        <ResearchVideo {...video} />
      </Reveal>
    </section>
  );
}
