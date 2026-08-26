import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("png-to-jpg")!;

export const metadata: Metadata = {
  title: "PNG to JPG",
  description: tool.longDescription,
};

export default function PngToJpgPage() {
  return <ToolPageLayout toolSlug="png-to-jpg" />;
}
