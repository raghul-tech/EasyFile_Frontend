import type { Metadata } from "next";
import ToolPageLayout from "@/src/components/ToolPageLayout";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("png-to-ico")!;

export const metadata: Metadata = {
  title: "PNG to ICO Online Free — Convert PNG to Favicon ICO Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/png-to-ico",
  },
  openGraph: {
    title: "PNG to ICO Online Free — Convert PNG to Favicon ICO Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/png-to-ico",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PNG to ICO — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/png-to-ico",
};

export default function PngToIcoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout toolSlug="png-to-ico" />
      <ToolSeoContent slug="png-to-ico" />
    </>
  );
}
