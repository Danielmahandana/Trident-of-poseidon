import React from "react";
import { NotPublished } from "@/components/NotPublished";

export const metadata = {
  title: "Playground — Labour Market Intelligence Lab",
  description:
    "No interactive labour-market forecasting tools have been published by the lab yet.",
};

export default function PlaygroundPage() {
  return (
    <NotPublished
      section="Interactive tools"
      title="No forecasting playground has been published yet."
    />
  );
}
