import type { Metadata } from "next";
import ImageConverterClient from "./ImageConverterClient";

export const metadata: Metadata = {
  title: "Image Converter – EasyFile",
  description:
    "Convert any image to JPG, PNG, WebP, BMP, TIFF or ICO instantly. Free, fast, and secure — no upload stored.",
};

export default function ConvertImagePage() {
  return <ImageConverterClient />;
}
