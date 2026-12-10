import React from "react";
import { ModelsAndForecasterSection } from "@/components/ModelsAndForecasterSection";

export const metadata = {
  title: "Playground — Forward & Backward Forecaster",
  description:
    "Interactive forward forecasting and backward hindcasting instrument powered by saved models in Supabase.",
};

export default function PlaygroundPage() {
  return (
    <div className="bg-[#F5F2EA] pt-20">
      <ModelsAndForecasterSection />
    </div>
  );
}
