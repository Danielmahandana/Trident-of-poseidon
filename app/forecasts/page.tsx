import React from "react";
import { ForecastWorkbench } from "@/components/ForecastWorkbench";

export const metadata = {
  title: "Forecasts — South Africa Labour Market Intelligence Lab",
  description:
    "Live SARIMA, SARIMAX (+Macro), and Ensemble projections for South African official unemployment and employment through 2029.",
};

export default function ForecastsPage() {
  return <ForecastWorkbench />;
}
