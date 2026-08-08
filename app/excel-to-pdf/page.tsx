import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("excel-to-pdf")!;

export const metadata: Metadata = {
  title: "Excel to PDF",
  description: tool.longDescription,
};

export default function ExcelToPdfPage() {
  return <ToolPageLayout toolSlug="excel-to-pdf" />;
}
