"use client";

import React from "react";

/**
 * Inspired by the stepped topographic bands in the 'Stillness' reference.
 * Pure architectural SVG with zero generic icons.
 */
export function SteppedHorizon({
  variant = "ridge",
  className = "",
}: {
  variant?: "ridge" | "basin";
  className?: string;
}) {
  const leftBands = [
    { y: 0, w: 46, color: "#1B5E63" },
    { y: 6, w: 68, color: "#14494E" },
    { y: 12, w: 94, color: "#0F383C" },
    { y: 18, w: 124, color: "#0D2D33" },
    { y: 24, w: 158, color: "#0A369D" },
    { y: 30, w: 196, color: "#1347B8" },
    { y: 36, w: 230, color: "#082975" },
  ];

  const rightBands = [
    { y: 4, w: 54, color: "#D95D39" },
    { y: 10, w: 82, color: "#C25031" },
    { y: 16, w: 112, color: "#64748B" },
    { y: 22, w: 146, color: "#475569" },
    { y: 28, w: 184, color: "#0A369D" },
    { y: 34, w: 222, color: "#154BC0" },
  ];

  return (
    <div
      className={`w-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 44"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-11 block"
      >
        {leftBands.map((b, i) => (
          <rect
            key={`l-${i}`}
            x={variant === "ridge" ? 0 : 1200 - b.w * 1.4}
            y={b.y}
            width={b.w * 1.4}
            height="5"
            fill={b.color}
            opacity={0.92 - i * 0.04}
          />
        ))}
        {rightBands.map((b, i) => (
          <rect
            key={`r-${i}`}
            x={variant === "ridge" ? 1200 - b.w * 1.35 : 0}
            y={b.y}
            width={b.w * 1.35}
            height="5"
            fill={b.color}
            opacity={0.9 - i * 0.04}
          />
        ))}
        <line
          x1="0"
          y1="43"
          x2="1200"
          y2="43"
          stroke="#0A369D"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
