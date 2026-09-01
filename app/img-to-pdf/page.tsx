import type { Metadata } from "next";
import ImageToPdfClient from "./ImageToPdfClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("img-to-pdf")!;

export const metadata: Metadata = {
  title: "Image to PDF Online Free — Convert JPG PNG WebP to PDF Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/img-to-pdf",
  },
  openGraph: {
    title: "Image to PDF Online Free — Convert JPG PNG WebP to PDF Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/img-to-pdf",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Image to PDF — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/img-to-pdf",
};

export default function ImageToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImageToPdfClient />
      <ToolSeoContent slug="img-to-pdf" />
    </>
  );
}

