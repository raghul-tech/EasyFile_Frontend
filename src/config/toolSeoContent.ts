// ---------------------------------------------------------------------------
// Per-tool SEO content
// ---------------------------------------------------------------------------
// Each entry provides:
//   summary   – 2-3 sentence paragraph shown below the tool UI
//   steps     – exactly 3 numbered "How it works" steps
//   faqs      – 3-5 real, accurate Q&A pairs specific to this tool
//
// NOTE: FAQ answers must reflect actual tool behaviour.
// Do NOT add fabricated file-size limits, compression percentages,
// or any claim you cannot verify against the backend.
// ---------------------------------------------------------------------------

export interface FaqItem {
  q: string;
  a: string;
}

export interface ToolSeoEntry {
  summary: string;
  steps: [string, string, string];
  faqs: FaqItem[];
}

export const toolSeoContent: Record<string, ToolSeoEntry> = {
  "compress-pdf": {
    summary:
      "EasyFile's PDF compressor reduces your PDF file size in seconds — no account, no watermarks, and no software to install. It's ideal for anyone who needs to email a large report, upload a document to a web form with a file-size cap, or simply save storage space. Three compression levels let you balance quality against size to suit your exact use case.",
    steps: [
      "Upload your PDF by dragging it onto the drop zone or clicking to browse your device.",
      "Choose a compression level — Low for the best quality, Medium for a balanced result, or High for the smallest possible file.",
      "Click «Compress PDF Now» and download your lighter PDF instantly.",
    ],
    faqs: [
      {
        q: "Is PDF compression on EasyFile completely free?",
        a: "Yes — completely free with no hidden fees, no subscription, and no account required. Just upload and compress.",
      },
      {
        q: "Will compression reduce my PDF's visual quality?",
        a: "It depends on the level you choose. Low compression preserves near-original quality with a modest size reduction. High compression achieves the smallest file but may visibly reduce image fidelity inside the PDF. Text and vector elements are unaffected by compression in all modes.",
      },
      {
        q: "Are my uploaded PDF files stored on your servers?",
        a: "No. Files are processed in memory to produce the compressed output and are never written to persistent storage. Your document stays private.",
      },
      {
        q: "What compression levels are available?",
        a: "Three levels: Low (slight reduction, maximum quality), Medium (balanced size and quality), and High (smallest file, lower image quality). The exact levels available may be updated dynamically from the server.",
      },
      {
        q: "Does it work on scanned PDFs?",
        a: "Yes. Scanned PDFs are image-heavy, so High compression will typically produce the most noticeable size reduction on them, though it may soften the scanned text.",
      },
    ],
  },

  "compress-image": {
    summary:
      "EasyFile's image compressor shrinks JPG, PNG, WebP, GIF, BMP, TIFF, and ICO files without forcing you to create an account or install anything. It's built for designers, bloggers, and developers who need web-ready images fast — whether you're optimising a hero photo, a product shot, or a batch of screenshots. Choose a preset level or dial in a custom quality value for precise control.",
    steps: [
      "Upload your image (JPG, PNG, WebP, GIF, BMP, TIFF, or ICO) by dragging it onto the drop zone or clicking to browse.",
      "Select a compression level — Low, Medium, or High — or adjust the quality slider to a custom value that suits your needs.",
      "Click «Compress Image» and download the optimised file immediately.",
    ],
    faqs: [
      {
        q: "Which image formats does the compressor support?",
        a: "JPG/JPEG, PNG, WebP, GIF, BMP, TIFF, and ICO files are all supported.",
      },
      {
        q: "Is this image compressor free to use?",
        a: "Yes — completely free, no signup required, and no watermarks are added to your compressed image.",
      },
      {
        q: "Will my images lose quality after compression?",
        a: "Higher compression levels reduce file size more aggressively and can introduce visible quality loss, especially on photos. Lower levels (or higher quality values on the custom slider) keep quality close to the original while still reducing file size.",
      },
      {
        q: "Are my images uploaded to a server or processed locally?",
        a: "Images are sent to EasyFile's server for compression and the result is returned to you. Files are not stored persistently — they are discarded after processing.",
      },
      {
        q: "Can I compress a PNG without converting it to JPG?",
        a: "Yes. PNG files are compressed as PNG — the output stays in the same format unless you explicitly use the Image Converter tool to change formats.",
      },
    ],
  },

  "excel-to-pdf": {
    summary:
      "EasyFile converts your Excel spreadsheets to PDF in seconds, preserving your column layout, fonts, and cell formatting without requiring Microsoft Office or a subscription. It's useful for sharing financial reports, data exports, and invoices in a format anyone can open. Upload an .xlsx file and get a clean, print-ready PDF immediately.",
    steps: [
      "Upload your Excel file (.xlsx) by dragging it to the drop zone or clicking to browse your device.",
      "EasyFile processes the spreadsheet server-side, converting each sheet to a properly formatted PDF page.",
      "Download the finished PDF — your layout, borders, and data are preserved as closely as possible.",
    ],
    faqs: [
      {
        q: "Which Excel file formats are supported?",
        a: ".xlsx files are supported.",
      },
      {
        q: "Is Excel to PDF conversion free?",
        a: "Yes — completely free with no account required. There are no usage limits or watermarks on the output PDF.",
      },
      {
        q: "Do I need Microsoft Excel installed?",
        a: "No. The conversion runs on EasyFile's server so you don't need Excel, Office 365, or any other software installed on your device.",
      },
      {
        q: "Will my spreadsheet formatting be preserved in the PDF?",
        a: "EasyFile preserves formatting as faithfully as possible — column widths, borders, bold/italic text, and basic cell styling are retained. Complex formulas are replaced by their calculated values in the output PDF.",
      },
      {
        q: "Are my spreadsheet files kept private?",
        a: "Files are transmitted securely, processed to produce the PDF, and are not stored on our servers afterward.",
      },
    ],
  },

  "img-to-pdf": {
    summary:
      "EasyFile's Image to PDF converter turns photos, scans, graphics, and screenshots into clean, high-resolution PDF documents instantly. Whether you need to combine receipts for expense reports, submit documents for official applications, or create printable PDF files from JPG, PNG, WebP, GIF, BMP, or TIFF images, our tool converts your files securely in seconds with zero loss in visual clarity.",
    steps: [
      "Upload your image (JPG, PNG, WebP, GIF, BMP, or TIFF) by dragging it into the drop zone or browsing your device.",
      "Click «Convert Image to PDF» to start the instant server-side conversion.",
      "Download your polished, ready-to-share PDF document immediately.",
    ],
    faqs: [
      {
        q: "Which image formats can I convert to PDF?",
        a: "You can convert JPG/JPEG, PNG, WebP, GIF, BMP, and TIFF images to PDF format.",
      },
      {
        q: "Is Image to PDF conversion completely free?",
        a: "Yes — 100% free with no hidden fees, no subscriptions, no daily limits, and absolutely no watermarks added.",
      },
      {
        q: "Will my image quality or resolution be reduced in the PDF?",
        a: "No. EasyFile embeds your image at its native resolution inside the PDF document, preserving sharp details, text clarity, and accurate colors.",
      },
      {
        q: "Are my uploaded images stored on your servers?",
        a: "No. Your files are processed securely in memory to generate the PDF and are immediately discarded. We never store or share your personal documents.",
      },
      {
        q: "Can I convert photos taken from mobile phones?",
        a: "Yes. Photos from iPhone, Android, digital cameras, and scanned documents (JPG, PNG, HEIC converted to JPG, etc.) are all fully supported.",
      },
    ],
  },

  "image-resizer": {
    summary:
      "EasyFile's image resizer lets you set an exact pixel width and height — or scale by percentage — for any JPG, PNG, WebP, GIF, or BMP image, with an optional aspect-ratio lock to prevent distortion. It's the quickest way to prepare profile photos, social-media banners, thumbnails, or any image that needs to fit a specific size requirement. No account, no software, no watermarks.",
    steps: [
      "Upload the image you want to resize by dragging it onto the drop zone or clicking to browse.",
      "Enter your target width and height in pixels, or choose a percentage scale. Toggle the aspect-ratio lock to keep proportions intact.",
      "Click «Resize Image» and download the resized file immediately.",
    ],
    faqs: [
      {
        q: "Which image formats can I resize?",
        a: "JPG/JPEG, PNG, WebP, GIF, and BMP files are supported.",
      },
      {
        q: "Is the image resizer free?",
        a: "Yes — completely free, no account needed, and no watermarks are added to the output.",
      },
      {
        q: "Can I lock the aspect ratio when resizing?",
        a: "Yes. Enable the aspect-ratio lock and changing either the width or height will automatically update the other dimension to maintain the original proportions.",
      },
      {
        q: "Can I resize by percentage instead of exact pixels?",
        a: "Yes. Switch to percentage mode and enter a scale factor — for example, 50% will halve both dimensions.",
      },
      {
        q: "Are my images stored after resizing?",
        a: "No. Images are processed on the server to apply the resize and the result is sent back to you. They are not stored persistently.",
      },
    ],
  },

  "jpg-to-png": {
    summary:
      "EasyFile converts JPG images to PNG instantly — no account, no desktop software, and no cost. PNG is a lossless format that supports transparency, making it the preferred choice for logos, icons, and graphics that need a clean, sharp edge. Upload your JPG and download a full-quality PNG in moments.",
    steps: [
      "Upload your JPG or JPEG file by dragging it onto the drop zone or clicking to browse.",
      "EasyFile converts the image to PNG format server-side, preserving all detail from the original.",
      "Download your PNG file immediately — no watermark, no quality loss.",
    ],
    faqs: [
      {
        q: "Is JPG to PNG conversion free?",
        a: "Yes — completely free with no signup and no watermarks on the output.",
      },
      {
        q: "Will the PNG output support transparency?",
        a: "PNG supports transparency as a format, but a JPG source has no alpha channel — so the converted PNG will have a solid (opaque) background matching the original. If you need a transparent background, you'd need a separate background-removal step.",
      },
      {
        q: "Does converting JPG to PNG improve image quality?",
        a: "PNG is lossless, so no further quality is lost during conversion. However, any compression artifacts already present in the JPG source will carry over — converting to PNG cannot restore detail that was discarded when the JPG was originally saved.",
      },
      {
        q: "Are my images kept private?",
        a: "Files are processed on the server to perform the conversion and are not stored persistently afterward.",
      },
    ],
  },

  "png-to-jpg": {
    summary:
      "EasyFile converts PNG files to JPG quickly and for free — no registration required. JPG uses lossy compression, which typically produces much smaller files than PNG, making it the practical choice for photographs, backgrounds, and any image that doesn't need transparency. Upload your PNG and get a compact, web-ready JPG in seconds.",
    steps: [
      "Upload your PNG file by dragging it onto the drop zone or clicking to browse your device.",
      "EasyFile converts the image to JPG format, merging any transparent areas onto a white background.",
      "Download your JPG — smaller file, same visual content.",
    ],
    faqs: [
      {
        q: "Is PNG to JPG conversion free?",
        a: "Yes — completely free, no account required, no watermarks.",
      },
      {
        q: "What happens to transparent areas in my PNG?",
        a: "PNG transparency (alpha channel) is not supported by the JPG format. Transparent pixels are filled with a white background during conversion.",
      },
      {
        q: "Will the JPG file be significantly smaller than my PNG?",
        a: "In most cases, yes. JPG compression is particularly effective on photographs and complex images. For simple graphics with large areas of flat colour, the size difference may be smaller.",
      },
      {
        q: "Are my files stored on EasyFile's servers?",
        a: "No. Files are processed in memory to produce the JPG output and are not written to persistent storage.",
      },
    ],
  },

  "png-to-ico": {
    summary:
      "EasyFile converts PNG images to the ICO format used for website favicons and application icons — free, with no signup required. A proper .ico file contains multiple icon sizes in a single package, ensuring your favicon looks sharp across browsers and operating systems. Upload your PNG and download a production-ready .ico file in seconds.",
    steps: [
      "Upload your PNG image (square images give the best results) by dragging it onto the drop zone or clicking to browse.",
      "EasyFile generates an ICO file containing the standard sizes needed for favicons and app icons.",
      "Download your .ico file and place it in your website's root directory, then reference it with a <link rel=\"icon\"> tag.",
    ],
    faqs: [
      {
        q: "Is PNG to ICO conversion free?",
        a: "Yes — completely free, no account needed, no watermarks.",
      },
      {
        q: "What size should my PNG source image be?",
        a: "A square PNG works best. 256×256 pixels or larger is recommended so the ICO output includes a high-resolution variant without upscaling.",
      },
      {
        q: "Which icon sizes are included in the output .ico file?",
        a: "The output ICO typically includes the standard favicon sizes (16×16, 32×32, 48×48, and 256×256). The exact sizes embedded depend on the conversion logic applied server-side.",
      },
      {
        q: "Can I use the output favicon directly on my website?",
        a: "Yes. Upload the .ico file to your site's root directory and add <link rel=\"icon\" href=\"/favicon.ico\"> to your HTML <head>.",
      },
      {
        q: "Are my images stored after conversion?",
        a: "No. Files are processed transiently and are not stored on EasyFile's servers.",
      },
    ],
  },

  "jpg-to-webp": {
    summary:
      "EasyFile converts JPG images to WebP — Google's modern image format that delivers significantly smaller file sizes at equivalent visual quality, making pages load faster. It's the recommended format for web images and is supported by all current browsers. Upload your JPG and download a WebP file ready to drop straight into your project.",
    steps: [
      "Upload your JPG or JPEG file by dragging it onto the drop zone or clicking to browse.",
      "EasyFile converts the image to WebP format server-side, optimising compression for web delivery.",
      "Download your WebP file — typically smaller than the original JPG at similar visual quality.",
    ],
    faqs: [
      {
        q: "Is JPG to WebP conversion free?",
        a: "Yes — completely free with no account required and no watermarks.",
      },
      {
        q: "Will my WebP file be smaller than the original JPG?",
        a: "WebP generally achieves better compression than JPG at equivalent quality. Results vary by image content — photographs tend to see the most noticeable size reduction.",
      },
      {
        q: "Is WebP supported in all browsers?",
        a: "WebP is supported in all modern browsers including Chrome, Firefox, Safari (since version 14), and Edge. If you need to support very old browsers, you may want to serve JPG as a fallback.",
      },
      {
        q: "Does conversion lose image quality?",
        a: "WebP conversion uses lossy compression similar to JPG. EasyFile applies a quality setting designed to preserve visual fidelity while reducing file size.",
      },
      {
        q: "Are my images stored on EasyFile's servers?",
        a: "No. Files are processed to produce the WebP output and are not stored persistently.",
      },
    ],
  },

  "convert-image": {
    summary:
      "EasyFile's universal image converter lets you change any image between JPG, PNG, WebP, BMP, TIFF, and ICO with a single click — no account, no software, no watermarks. It's the right tool when you need a specific format for a project, a CMS upload requirement, or a design asset hand-off. Select your target format, upload your image, and download the result instantly.",
    steps: [
      "Upload any image (JPG, PNG, WebP, BMP, TIFF, or ICO) by dragging it onto the drop zone or clicking to browse.",
      "Choose your target format from the format selector — JPG, PNG, WebP, BMP, TIFF, or ICO.",
      "Click «Convert File» and download the converted image immediately.",
    ],
    faqs: [
      {
        q: "Which formats can I convert between?",
        a: "You can convert any of the following to any other: JPG/JPEG, PNG, WebP, BMP, TIFF, and ICO.",
      },
      {
        q: "Is the image converter free?",
        a: "Yes — completely free, no signup required, no watermarks added.",
      },
      {
        q: "What happens to transparency when converting to JPG?",
        a: "JPG does not support transparency. Any transparent areas (alpha channel) in your source image will be filled with a white background when converting to JPG.",
      },
      {
        q: "Are my images stored after conversion?",
        a: "No. Images are processed in memory to perform the format conversion and are not written to persistent storage on EasyFile's servers.",
      },
      {
        q: "Can I convert multiple images at once?",
        a: "Currently, the converter processes one image at a time. Upload, convert, and download each file individually.",
      },
    ],
  },
};
