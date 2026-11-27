import React from "react";
import { ProgressLog } from "@/components/ProgressLog";

export const metadata = {
  title: "02 Publications & Research Notes — Labour Market Intelligence Lab",
  description:
    "Working papers, technical reports, findings, and continuous research notes from the lab.",
};

export default function PublicationsPage() {
  return (
    <div className="bg-[#F5F2EA] pt-20">
      <ProgressLog />
    </div>
  );
}
