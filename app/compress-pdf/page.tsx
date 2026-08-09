import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("compress-pdf")!;

export const metadata: Metadata = {
  title: "Compress PDF",
  description: tool.longDescription,
};

export default function CompressPdfPage() {
  return <ToolPageLayout toolSlug="compress-pdf" />;
}
