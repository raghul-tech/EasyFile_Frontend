import type { Metadata } from "next";
import CompressImageClient from "./CompressImageClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("compress-image")!;

export const metadata: Metadata = {
  title: "Compress Image Online Free — Reduce Image File Size Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/compress-image",
  },
  openGraph: {
    title: "Compress Image Online Free — Reduce Image File Size Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/compress-image",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Compress Image — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/compress-image",
};

export default function CompressImagePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CompressImageClient />
      <ToolSeoContent slug="compress-image" />
    </>
  );
}
