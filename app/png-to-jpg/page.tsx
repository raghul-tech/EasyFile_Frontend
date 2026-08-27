import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("png-to-jpg")!;

export const metadata: Metadata = {
  title: "PNG to JPG Online Free — Convert PNG Images to JPG Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/png-to-jpg",
  },
  openGraph: {
    title: "PNG to JPG Online Free — Convert PNG Images to JPG Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/png-to-jpg",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PNG to JPG — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/png-to-jpg",
};

export default function PngToJpgPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout toolSlug="png-to-jpg" />
      <ToolSeoContent slug="png-to-jpg" />
    </>
  );
}
