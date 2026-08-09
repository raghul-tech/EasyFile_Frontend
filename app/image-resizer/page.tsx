import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("image-resizer")!;

export const metadata: Metadata = {
  title: "Image Resizer",
  description: tool.longDescription,
};

export default function ImageResizerPage() {
  return <ToolPageLayout toolSlug="image-resizer" />;
}
