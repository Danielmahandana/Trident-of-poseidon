import React from "react";
import { NotPublished } from "@/components/NotPublished";

export const metadata = {
  title: "Models — Labour Market Intelligence Lab",
  description: "No labour-market models have been published by the lab yet.",
};

export default function ModelsPage() {
  return (
    <NotPublished
      section="Models"
      title="No labour-market models have been published yet."
    />
  );
}
