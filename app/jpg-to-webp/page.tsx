import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("jpg-to-webp")!;

export const metadata: Metadata = {
  title: "JPG to WebP Online Free — Convert JPG to WebP for Faster Web | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/jpg-to-webp",
  },
  openGraph: {
    title: "JPG to WebP Online Free — Convert JPG to WebP for Faster Web | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/jpg-to-webp",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "JPG to WebP — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/jpg-to-webp",
};

export default function JpgToWebpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout toolSlug="jpg-to-webp" />
      <ToolSeoContent slug="jpg-to-webp" />
    </>
  );
}
