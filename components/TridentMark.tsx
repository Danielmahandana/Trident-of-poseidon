"use client";

import React from "react";

export function TridentMark({
  className = "w-7 h-7",
  color = "currentColor",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Central shaft */}
      <path
        d="M16 4V28"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      {/* Central spear tip */}
      <path
        d="M13.5 7.5L16 3.5L18.5 7.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Outer prongs with architectural stepped shoulders */}
      <path
        d="M7 9.5V16.5C7 19.2 9.5 21 16 21C22.5 21 25 19.2 25 16.5V9.5"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M5 11.5L7 8.5L9 11.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      <path
        d="M23 11.5L25 8.5L27 11.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="square"
      />
      {/* Horizon crossbar */}
      <path
        d="M12.5 25H19.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function EditorialDiamond({
  className = "w-3.5 h-3.5",
  color = "#0A369D",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
        fill={color}
      />
    </svg>
  );
}

export function ArchitecturalArrow({
  className = "w-4 h-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}
