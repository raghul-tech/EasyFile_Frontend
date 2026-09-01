import {
  compressPdf,
  excelToPdf,
  resizeImage,
  convertJpgToWebp,
  convertPngToIco,
  convertJpgToPng,
  convertPngToJpg,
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
  /** ≤160-char SEO meta description shown in search results */
  seoDescription: string;
  category?: "pdf" | "image" | "convert";
  badge?: string;
  icon?: string;           // Deprecated: use svgIconPath instead
  svgIconPath: string;     // SVG path(s) for crisp professional icon rendering
  gradient: string;        // Tailwind gradient classes for the card
  acceptedTypes: string;   // File input accept attribute
  acceptedLabel: string;   // Human-readable accepted types
  processFn: (file: File) => Promise<ProcessedFileResult>;
  showInNav?: boolean;     // Whether to show in the top navigation bar
}

// ---------------------------------------------------------------------------
export const tools: ToolConfig[] = [
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortName: "Compress",
    description: "Reduce PDF file size without losing quality",
    longDescription:
      "Upload your PDF and we'll compress it to a smaller size while maintaining readability. Perfect for email attachments and web uploads.",
    seoDescription:
      "Compress PDF files online free — no signup needed. Choose Low, Medium or High compression to shrink your PDF while keeping it readable.",
    category: "pdf",
    badge: "PDF",
    // Document icon with horizontal lines (PDF file)
    svgIconPath:
      "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    gradient: "from-indigo-500 to-violet-600",
    acceptedTypes: ".pdf",
    acceptedLabel: "PDF files (.pdf)",
    processFn: compressPdf,
    showInNav: true,
  },
  {
    slug: "compress-image",
    name: "Compress Image",
    shortName: "Compress",
    description: "Reduce image file size while maintaining quality",
    longDescription:
      "Compress JPG, PNG, WebP, GIF, BMP, and TIFF images instantly. Customize compression levels and quality ranges for maximum file size reduction.",
    seoDescription:
      "Compress JPG, PNG, WebP and more online for free — no account required. Adjust quality and compression level to get smaller images instantly.",
    category: "image",
    badge: "Image",
    // Arrows pointing inward (compress/shrink)
    svgIconPath:
      "M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25",
    gradient: "from-emerald-500 to-teal-600",
    acceptedTypes: ".jpg,.jpeg,.png,.webp,.gif,.bmp,.tiff,.ico",
    acceptedLabel: "Any image (JPG, PNG, WebP, GIF, BMP, TIFF, ICO)",
    processFn: notImplemented,
    showInNav: true,
  },
  {
    slug: "excel-to-pdf",
    name: "Excel to PDF",
    shortName: "Convert",
    description: "Convert Excel spreadsheets (.xlsx) to PDF format",
    longDescription:
      "Transform your Excel files (.xlsx) into professional PDF documents. Keeps formatting and layout intact.",
    seoDescription:
      "Convert Excel to PDF online free — no signup. Upload .xlsx and get a clean, print-ready PDF with formatting preserved instantly.",
    category: "pdf",
    badge: "XLSX",
    // Table/spreadsheet icon
    svgIconPath:
      "M3 10h18M3 14h18M10 3v18M6 3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6a3 3 0 013-3z",
    gradient: "from-emerald-500 to-teal-600",
    acceptedTypes: ".xlsx",
    acceptedLabel: "Excel files (.xlsx)",
    processFn: excelToPdf,
    showInNav: true,
  },

  {
    slug: "img-to-pdf",
    name: "Image to PDF",
    shortName: "Convert",
    description: "Convert an image into a shareable PDF document",
    longDescription:
      "Upload JPG, PNG, WebP, GIF, BMP, or TIFF images and convert them into clean, high-resolution PDF documents instantly.",
    seoDescription:
      "Convert JPG, PNG, WebP, GIF, BMP, and TIFF images to PDF online for free — no signup required. Instant conversion and download.",
    category: "pdf",
    badge: "Image → PDF",
    svgIconPath:
      "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
    gradient: "from-rose-500 to-red-600",
    acceptedTypes: ".jpg,.jpeg,.png,.webp,.gif,.bmp,.tiff",
    acceptedLabel: "Image files (JPG, PNG, WebP, GIF, BMP, TIFF)",
    processFn: notImplemented,
    showInNav: true,
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    shortName: "Resize",
    description: "Resize images to any dimension instantly",
    longDescription:
      "Quickly resize your images to the perfect dimensions. Great for social media, thumbnails, and web optimization.",
    seoDescription:
      "Resize images to any width or height online for free — no signup. Set exact pixels or percentage scale with optional aspect-ratio lock. Instant download.",
    category: "image",
    badge: "Dimensions",
    // Arrows pointing outward in 4 directions (resize/expand)
    svgIconPath:
      "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4",
    gradient: "from-blue-500 to-cyan-500",
    acceptedTypes: ".jpg,.jpeg,.png,.webp,.gif,.bmp",
    acceptedLabel: "Image files (JPG, PNG, WebP, GIF, BMP)",
    processFn: resizeImage,
    showInNav: true,
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG",
    shortName: "Convert",
    description: "Convert JPG images to transparent PNG format",
    longDescription:
      "Convert your JPG images to PNG format instantly. Ideal for web graphics, logos, and images requiring transparency support.",
    seoDescription:
      "Convert JPG to PNG online free — no signup needed. Lossless PNG output, perfect for logos and graphics that need transparency support. Instant download.",
    category: "convert",
    badge: "JPG → PNG",
    // Switch/swap arrows (format conversion)
    svgIconPath:
      "M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",
    gradient: "from-sky-500 to-blue-500",
    acceptedTypes: ".jpg,.jpeg",
    acceptedLabel: "JPG/JPEG files (.jpg, .jpeg)",
    processFn: convertJpgToPng,
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG",
    shortName: "Convert",
    description: "Convert PNG images to compact JPG format",
    longDescription:
      "Convert PNG images to standard JPG format. Reduce file size while keeping high visual quality.",
    seoDescription:
      "Convert PNG to JPG online free — no account needed. Shrink large PNG files to compact, web-friendly JPG with preserved visual quality. Download instantly.",
    category: "convert",
    badge: "PNG → JPG",
    // Switch/swap arrows (same concept, different gradient distinguishes it)
    svgIconPath:
      "M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",
    gradient: "from-orange-500 to-amber-500",
    acceptedTypes: ".png",
    acceptedLabel: "PNG files (.png)",
    processFn: convertPngToJpg,
  },
  {
    slug: "png-to-ico",
    name: "PNG to ICO",
    shortName: "Convert",
    description: "Convert PNG images to ICO favicon format",
    longDescription:
      "Convert your PNG images to ICO format for website favicons and app icons instantly.",
    seoDescription:
      "Convert PNG to ICO favicon online free — no signup. Create multi-size .ico files for websites and apps from any PNG image. Instant, private, no watermark.",
    category: "convert",
    badge: "Favicon",
    // Clean browser window icon (favicons for websites & apps)
    svgIconPath:
      "M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm0 4h16M8 6.5h.01M11 6.5h.01M14 6.5h.01",
    gradient: "from-indigo-500 to-blue-500",
    acceptedTypes: ".png",
    acceptedLabel: "PNG files (.png)",
    processFn: convertPngToIco,
  },
  {
    slug: "jpg-to-webp",
    name: "JPG to WebP",
    shortName: "Convert",
    description: "Convert JPG to modern WebP format for the web",
    longDescription:
      "Convert your JPG images to WebP — the modern image format that provides superior compression. Up to 30% smaller files with the same quality.",
    seoDescription:
      "Convert JPG to WebP online free — no signup. Produce smaller, faster-loading WebP images from any JPG file. Perfect for web performance optimisation.",
    category: "convert",
    badge: "WebP",
    // Lightning bolt (speed / modern format)
    svgIconPath: "M13 10V3L4 14h7v7l9-11h-7z",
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
    seoDescription:
      "Convert images between JPG, PNG, WebP, BMP, TIFF and ICO online free — no signup. One-click format conversion, instant download, files never stored.",
    category: "convert",
    badge: "Multi-Format",
    // Circular refresh/cycle arrows (universal conversion)
    svgIconPath:
      "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
    gradient: "from-violet-500 to-purple-600",
    acceptedTypes: "image/*",
    acceptedLabel: "Any image (JPG, PNG, WebP, BMP, TIFF, ICO …)",
    processFn: notImplemented,
    showInNav: true,
  },
];

// ---------------------------------------------------------------------------
// Helper to find a tool by its slug
// ---------------------------------------------------------------------------
export function getToolBySlug(slug: string): ToolConfig | undefined {
  return tools.find((t) => t.slug === slug);
}
