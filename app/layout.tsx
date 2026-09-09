import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import Script from "next/script";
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

  // No verification meta tag needed — this domain is verified via DNS TXT record.
  // verification: {
  //   google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION_CODE,
  // },


  // Single source of truth for favicons — no duplicate manual <link> tags in <head>.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/favicon180x180.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} h-full`}>
      <head>
        {/* Google AdSense — loaded via next/script for proper load-order handling */}
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
            }`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body className="flex min-h-full flex-col bg-white text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <AdSidebarLayout
          // sidebarSlot={process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT_ID}
          // mobileSlot={process.env.NEXT_PUBLIC_ADSENSE_MOBILE_SLOT_ID}
          >
            <main className="flex flex-1 flex-col">{children}</main>
          </AdSidebarLayout>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}