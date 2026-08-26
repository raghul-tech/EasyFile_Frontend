import type { Metadata } from "next";
import CompressImageClient from "./CompressImageClient";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("compress-image")!;

export const metadata: Metadata = {
  title: "Compress Image — Reduce Image File Size Online Instantly",
  description:
    tool?.longDescription ||
    "Compress JPG, PNG, WebP, and other image files online for free. Adjust compression levels and quality ranges.",
};

export default function CompressImagePage() {
  return <CompressImageClient />;
}
