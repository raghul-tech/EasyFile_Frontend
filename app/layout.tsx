import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/src/context/AuthContext";
import Navbar from "@/src/components/Navbar";
import Footer from "@/src/components/Footer";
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
  icons: {
    icon: [{ url: "/icon32.png", type: "image/png" }],
    shortcut: "/icon32.png",
    apple: "/icon32.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} h-full`}>
      <head>
        <link rel="icon" href="/icon32.png" type="image/png" />
        <link rel="shortcut icon" href="/icon32.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon32.png" />
      </head>
      <body className="flex min-h-full flex-col bg-white text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex flex-1 flex-col">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
