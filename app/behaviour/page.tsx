import React from "react";
import { NotPublished } from "@/components/NotPublished";

export const metadata = {
  title: "Model Behaviour — Labour Market Intelligence Lab",
  description: "No model behaviour studies have been published by the lab yet.",
};

export default function BehaviourPage() {
  return (
    <NotPublished
      section="Model behaviour"
      title="No model behaviour studies have been published yet."
    />
  );
}
