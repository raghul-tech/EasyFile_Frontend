import type { Metadata } from "next";
import ImageResizerClient from "./ImageResizerClient";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("image-resizer")!;

export const metadata: Metadata = {
  title: "Image Resizer — Resize Images Online Instantly",
  description:
    tool?.longDescription ||
    "Resize images to custom width, height, or percentage scale online with aspect ratio lock. Fast and secure.",
};

export default function ImageResizerPage() {
  return <ImageResizerClient />;
}

