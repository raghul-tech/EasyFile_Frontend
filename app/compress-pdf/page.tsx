import type { Metadata } from "next";
import CompressPdfClient from "./CompressPdfClient";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("compress-pdf")!;

export const metadata: Metadata = {
  title: "Compress PDF — Reduce PDF File Size Online Instantly",
  description:
    tool?.longDescription ||
    "Compress PDF files online for free. Choose Low, Medium, or High compression to reduce file size while keeping readability.",
};

export default function CompressPdfPage() {
  return <CompressPdfClient />;
}
