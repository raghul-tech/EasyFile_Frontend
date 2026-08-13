import {
  compressPdf,
  excelToPdf,
  resizeImage,
  convertJpgToPng,
  convertPngToJpg,
  convertJpgToWebp,
  type ProcessedFileResult,
} from "@/src/services/mockApi";

// Stub processFn for tools that manage their own full-page logic
const notImplemented = async (): Promise<ProcessedFileResult> => ({
  success: false,
  fileName: "",
  originalSize: "",
  processedSize: "",
  downloadUrl: "",
  message: "Use the dedicated tool page.",
});


// ---------------------------------------------------------------------------
// Tool definition type
// ---------------------------------------------------------------------------
export interface ToolConfig {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  icon: string;       // Emoji icon for v1
  gradient: string;   // Tailwind gradient classes for the card
  acceptedTypes: string;   // File input accept attribute
  acceptedLabel: string;   // Human-readable accepted types
  processFn: (file: File) => Promise<ProcessedFileResult>;
}

// ---------------------------------------------------------------------------
// All tools
// ---------------------------------------------------------------------------
export const tools: ToolConfig[] = [
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortName: "Compress",
    description: "Reduce PDF file size without losing quality",
    longDescription:
      "Upload your PDF and we'll compress it to a smaller size while maintaining readability. Perfect for email attachments and web uploads.",
    icon: "📄",
    gradient: "from-red-500 to-orange-500",
    acceptedTypes: ".pdf",
    acceptedLabel: "PDF files (.pdf)",
    processFn: compressPdf,
  },
  {
    slug: "excel-to-pdf",
    name: "Excel to PDF",
    shortName: "Convert",
    description: "Convert Excel spreadsheets to PDF format",
    longDescription:
      "Transform your Excel files (.xls, .xlsx, .csv) into professional PDF documents. Keeps formatting and layout intact.",
    icon: "📊",
    gradient: "from-green-500 to-emerald-500",
    acceptedTypes: ".xls,.xlsx,.csv",
    acceptedLabel: "Excel files (.xls, .xlsx, .csv)",
    processFn: excelToPdf,
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    shortName: "Resize",
    description: "Resize images to any dimension instantly",
    longDescription:
      "Quickly resize your images to the perfect dimensions. Great for social media, thumbnails, and web optimization.",
    icon: "🖼️",
    gradient: "from-blue-500 to-cyan-500",
    acceptedTypes: ".jpg,.jpeg,.png,.webp,.gif,.bmp",
    acceptedLabel: "Image files (JPG, PNG, WebP, GIF, BMP)",
    processFn: resizeImage,
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG",
    shortName: "Convert",
    description: "Convert JPG images to PNG with transparency support",
    longDescription:
      "Convert your JPG/JPEG images to PNG format. PNG supports transparency and lossless compression — ideal for logos and graphics.",
    icon: "🔄",
    gradient: "from-violet-500 to-purple-500",
    acceptedTypes: ".jpg,.jpeg",
    acceptedLabel: "JPG/JPEG files (.jpg, .jpeg)",
    processFn: convertJpgToPng,
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG",
    shortName: "Convert",
    description: "Convert PNG images to smaller JPG files",
    longDescription:
      "Convert your PNG images to JPG format for significantly smaller file sizes. Perfect for photos and web images where transparency isn't needed.",
    icon: "🔁",
    gradient: "from-amber-500 to-yellow-500",
    acceptedTypes: ".png",
    acceptedLabel: "PNG files (.png)",
    processFn: convertPngToJpg,
  },
  {
    slug: "jpg-to-webp",
    name: "JPG to WebP",
    shortName: "Convert",
    description: "Convert JPG to modern WebP format for the web",
    longDescription:
      "Convert your JPG images to WebP — the modern image format that provides superior compression. Up to 30% smaller files with the same quality.",
    icon: "⚡",
    gradient: "from-pink-500 to-rose-500",
    acceptedTypes: ".jpg,.jpeg",
    acceptedLabel: "JPG/JPEG files (.jpg, .jpeg)",
    processFn: convertJpgToWebp,
  },
  {
    slug: "convert-image",
    name: "Image Converter",
    shortName: "Convert",
    description: "Convert images between JPG, PNG, WebP, BMP, TIFF and ICO",
    longDescription:
      "Universal image format converter. Upload any image and convert it to JPG, JPEG, PNG, WebP, BMP, TIFF, or ICO with a single click.",
    icon: "🔄",
    gradient: "from-violet-500 to-purple-600",
    acceptedTypes: "image/*",
    acceptedLabel: "Any image (JPG, PNG, WebP, BMP, TIFF, ICO …)",
    processFn: notImplemented,
  },
];

// ---------------------------------------------------------------------------
// Helper to find a tool by its slug
// ---------------------------------------------------------------------------
export function getToolBySlug(slug: string): ToolConfig | undefined {
  return tools.find((t) => t.slug === slug);
}
