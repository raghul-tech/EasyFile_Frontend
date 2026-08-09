import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("jpg-to-png")!;

export const metadata: Metadata = {
  title: "JPG to PNG",
  description: tool.longDescription,
};

export default function JpgToPngPage() {
  return <ToolPageLayout toolSlug="jpg-to-png" />;
}
