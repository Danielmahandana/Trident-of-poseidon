import React from "react";
import { NotPublished } from "@/components/NotPublished";

export const metadata = {
  title: "Research Updates — Labour Market Intelligence Lab",
  description: "No additional research updates have been published yet.",
};

export default function ProgressPage() {
  return (
    <NotPublished
      section="Research updates"
      title="No additional research updates have been published yet."
    />
  );
}
