import type { Metadata } from "next";
import ExcelToPdfClient from "./ExcelToPdfClient";
import ToolSeoContent from "@/src/components/ToolSeoContent";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("excel-to-pdf")!;

export const metadata: Metadata = {
  title: "Excel to PDF Online Free — Convert Spreadsheets to PDF Instantly | EasyFile",
  description: tool.seoDescription,
  alternates: {
    canonical: "https://easy-file.in/excel-to-pdf",
  },
  openGraph: {
    title: "Excel to PDF Online Free — Convert Spreadsheets to PDF Instantly | EasyFile",
    description: tool.seoDescription,
    url: "https://easy-file.in/excel-to-pdf",
    siteName: "EasyFile",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Excel to PDF — EasyFile",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  url: "https://easy-file.in/excel-to-pdf",
};

export default function ExcelToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ExcelToPdfClient />
      <ToolSeoContent slug="excel-to-pdf" />
    </>
  );
}
