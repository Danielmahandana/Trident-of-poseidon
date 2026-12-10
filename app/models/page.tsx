import React from "react";
import { ModelsAndForecasterSection } from "@/components/ModelsAndForecasterSection";

export const metadata = {
  title: "Models & Forecaster — Labour Market Intelligence Lab",
  description:
    "Upload saved models to Supabase and run forward and backward labour market forecasts.",
};

export default function ModelsPage() {
  return (
    <div className="bg-[#F5F2EA] pt-20">
      <ModelsAndForecasterSection />
    </div>
  );
}
