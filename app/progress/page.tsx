import React from "react";
import { ProgressLog } from "@/components/ProgressLog";
import { SteppedHorizon } from "@/components/SteppedHorizon";

export const metadata = {
  title: "Lab Progress — Trident of Poseidon",
  description:
    "Continuous research changelog, evaluation runs, dataset updates, and field notes.",
};

export default function ProgressPage() {
  return (
    <div className="bg-[#FAF8F4] pt-20">
      <ProgressLog />
      <SteppedHorizon variant="basin" />
    </div>
  );
}
