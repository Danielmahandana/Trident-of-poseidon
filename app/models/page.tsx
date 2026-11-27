import React from "react";
import { EvalsWorkbench } from "@/components/EvalsWorkbench";
import { BehaviourInspector } from "@/components/BehaviourInspector";

export const metadata = {
  title: "03 Models & Evaluations — Labour Market Intelligence Lab",
  description:
    "Forecasting systems, Pareto evaluation benchmarks, and mechanistic model behaviour audits.",
};

export default function ModelsPage() {
  return (
    <div className="bg-[#F5F2EA] pt-20">
      <EvalsWorkbench />
      <BehaviourInspector />
    </div>
  );
}
