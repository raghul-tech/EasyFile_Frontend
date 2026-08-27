import type { Metadata } from "next";
import ImageConverterClient from "./ImageConverterClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("convert-image")!;

export const metadata: Metadata = {
  title: "Image Converter Online Free — Convert JPG PNG WebP BMP TIFF ICO | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/convert-image",
  },
  openGraph: {
    title: "Image Converter Online Free — Convert JPG PNG WebP BMP TIFF ICO | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/convert-image",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Image Converter — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/convert-image",
};

export default function ConvertImagePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImageConverterClient />
      <ToolSeoContent slug="convert-image" />
    </>
  );
}
