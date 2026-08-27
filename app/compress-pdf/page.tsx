import type { Metadata } from "next";
import CompressPdfClient from "./CompressPdfClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("compress-pdf")!;

export const metadata: Metadata = {
  title: "Compress PDF Online Free — Reduce PDF File Size Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/compress-pdf",
  },
  openGraph: {
    title: "Compress PDF Online Free — Reduce PDF File Size Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/compress-pdf",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Compress PDF — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/compress-pdf",
};

export default function CompressPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CompressPdfClient />
      <ToolSeoContent slug="compress-pdf" />
    </>
  );
}
