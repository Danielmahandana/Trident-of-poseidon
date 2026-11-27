import React from "react";
import { ResearchIndex } from "@/components/ResearchIndex";

export const metadata = {
  title: "01 Research — Labour Market Intelligence Lab",
  description:
    "Grouped empirical research studies on South Africa's labour market, backed by Stats SA LMDSA / QLFS microdata.",
};

export default function ResearchPage() {
  return <ResearchIndex />;
}
