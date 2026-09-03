import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/src/context/AuthContext";
import Navbar from "@/src/components/Navbar";
import Footer from "@/src/components/Footer";
import AdSidebarLayout from "@/src/components/AdSidebarLayout";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "EasyFile — Free File Utility Tools",
    template: "%s | EasyFile",
  },
  description:
    "Compress, convert, and resize files instantly — free, no signup required. PDF compression, Excel to PDF, image resizing, and format conversion.",
  keywords: [
    "PDF compressor",
    "Excel to PDF",
    "image resizer",
    "JPG to PNG",
    "PNG to JPG",
    "JPG to WebP",
    "free file tools",
    "online file converter",
  ],
  // ── Google Search Console verification ──────────────────────────────────────
  // 1. Go to https://search.google.com/search-console
  // 2. Add https://easy-file.in as a property
  // 3. Choose "HTML tag" verification → copy the content="..." value
  // 4. Replace "YOUR_GOOGLE_VERIFICATION_CODE_HERE" with that value
  // ────────────────────────────────────────────────────────────────────────────
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION_CODE,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/favicon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} h-full`}>
      <head>
        {/* Favicon declarations */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/favicon-192x192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/favicon180x180.png" />
        {/* Google AdSense */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-4648033476274708"}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col bg-white text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <AdSidebarLayout
            sidebarSlot={process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT_ID || "9811653209"}
            mobileSlot={process.env.NEXT_PUBLIC_ADSENSE_MOBILE_SLOT_ID || "9811653209"}
          >
            <main className="flex flex-1 flex-col">{children}</main>
          </AdSidebarLayout>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
