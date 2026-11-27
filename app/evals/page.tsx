import React from "react";
import { NotPublished } from "@/components/NotPublished";

export const metadata = {
  title: "Evaluations — Labour Market Intelligence Lab",
  description: "No model evaluations have been published by the lab yet.",
};

export default function EvalsPage() {
  return (
    <NotPublished
      section="Evaluations"
      title="No model evaluations have been published yet."
    />
  );
}
