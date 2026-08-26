import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("jpg-to-webp")!;

export const metadata: Metadata = {
  title: "JPG to WebP",
  description: tool.longDescription,
};

export default function JpgToWebpPage() {
  return <ToolPageLayout toolSlug="jpg-to-webp" />;
}
