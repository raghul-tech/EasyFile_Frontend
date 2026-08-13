import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("png-to-ico")!;

export const metadata: Metadata = {
  title: "PNG to ICO Converter – EasyFile",
  description: tool.longDescription,
};

export default function PngToIcoPage() {
  return <ToolPageLayout toolSlug="png-to-ico" />;
}
