import React from "react";
import { EvalsWorkbench } from "@/components/EvalsWorkbench";

export const metadata = {
  title: "Evaluations — Labour Market Intelligence Lab",
  description:
    "Out-of-sample rolling-origin cross-validation benchmarks and Stats SA QLFS survey noise floors.",
};

export default function EvalsPage() {
  return <EvalsWorkbench />;
}
