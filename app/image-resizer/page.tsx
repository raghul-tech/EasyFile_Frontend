import type { Metadata } from "next";
import ImageResizerClient from "./ImageResizerClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("image-resizer")!;

export const metadata: Metadata = {
  title: "Image Resizer Online Free — Resize Images to Any Dimension | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/image-resizer",
  },
  openGraph: {
    title: "Image Resizer Online Free — Resize Images to Any Dimension | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/image-resizer",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Image Resizer — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/image-resizer",
};

export default function ImageResizerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImageResizerClient />
      <ToolSeoContent slug="image-resizer" />
    </>
  );
}
