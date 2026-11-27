import React from "react";
import { EvalsWorkbench } from "@/components/EvalsWorkbench";
import { SteppedHorizon } from "@/components/SteppedHorizon";

export const metadata = {
  title: "Evaluations — Trident of Poseidon",
  description:
    "Pareto-optimal labour forecasting benchmarks, horizon calibration, and sector skill-shift precision.",
};

export default function EvalsPage() {
  return (
    <div className="bg-[#FAF8F4] pt-20">
      <EvalsWorkbench />
      <SteppedHorizon variant="basin" />
    </div>
  );
}
