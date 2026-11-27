import React from "react";
import { BehaviourInspector } from "@/components/BehaviourInspector";
import { SteppedHorizon } from "@/components/SteppedHorizon";

export const metadata = {
  title: "Model Behaviour — Trident of Poseidon",
  description:
    "Mechanistic audits and shock-reasoning traces for Poseidon labour market intelligence models.",
};

export default function BehaviourPage() {
  return (
    <div className="bg-[#FAF8F4] pt-20">
      <BehaviourInspector />
      <SteppedHorizon variant="ridge" />
    </div>
  );
}
