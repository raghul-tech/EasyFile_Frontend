import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("jpg-to-png")!;

export const metadata: Metadata = {
  title: "JPG to PNG Online Free — Convert JPG Images to PNG Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/jpg-to-png",
  },
  openGraph: {
    title: "JPG to PNG Online Free — Convert JPG Images to PNG Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/jpg-to-png",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "JPG to PNG — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/jpg-to-png",
};

export default function JpgToPngPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout toolSlug="jpg-to-png" />
      <ToolSeoContent slug="jpg-to-png" />
    </>
  );
}
