import type { Metadata } from "next";
import ExcelToPdfClient from "./ExcelToPdfClient";
import { getToolBySlug } from "@/src/config/toolsConfig";

const tool = getToolBySlug("excel-to-pdf")!;

export const metadata: Metadata = {
  title: "Excel to PDF — Convert Spreadsheets to PDF Online Free",
  description:
    tool?.longDescription ||
    "Convert Excel spreadsheets (.xlsx, .xls, .csv) into clean PDF documents online for free. Fast, secure, no registration needed.",
};

export default function ExcelToPdfPage() {
  return <ExcelToPdfClient />;
}
