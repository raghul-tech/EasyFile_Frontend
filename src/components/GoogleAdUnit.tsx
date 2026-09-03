"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

interface GoogleAdUnitProps {
  /** AdSense ad slot ID — get this from your AdSense dashboard */
  slot?: string;
  /** ad format: "auto" | "rectangle" | "horizontal" | "vertical" */
  format?: string;
  /** responsive fill — set true for responsive ads */
  responsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const IS_PROD = process.env.NODE_ENV === "production";
const CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-4648033476274708";
const DEFAULT_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT_ID || "9811653209";

/**
 * GoogleAdUnit — renders a Google AdSense ad unit in production.
 * In development (localhost / NODE_ENV !== "production"), a clearly labeled
 * placeholder is shown so you can verify layout and placement without
 * triggering AdSense (which never serves real ads on localhost anyway).
 *
 * The AdSense publisher script is loaded globally via app/layout.tsx.
 *
 * Usage:
 *   <GoogleAdUnit slot="9811653209" format="auto" responsive />
 */
export default function GoogleAdUnit({
  slot = DEFAULT_SLOT,
  format = "auto",
  responsive = true,
  className = "",
  style,
}: GoogleAdUnitProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!IS_PROD) return; // Don't push on localhost
    if (pushedRef.current) return;

    const pushAd = () => {
      if (pushedRef.current) return;
      // Only push if the element is rendered and visible (avoid availableWidth=0 error)
      if (adRef.current && adRef.current.offsetWidth > 0) {
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          pushedRef.current = true;
        } catch {
          // Suppress duplicate push or already initialized errors gracefully
        }
      }
    };

    pushAd();

    // If initially hidden (e.g. responsive breakpoint switch), listen for resize
    if (!pushedRef.current) {
      const handleResize = () => {
        pushAd();
        if (pushedRef.current) {
          window.removeEventListener("resize", handleResize);
        }
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  // ── Development placeholder ──────────────────────────────────────────────
  if (!IS_PROD) {
    return (
      <div
        className={`flex items-center justify-center border-2 border-dashed border-blue-300 bg-blue-50/80 rounded-lg p-2 text-center ${className}`}
        style={{ minHeight: 90, ...style }}
      >
        <span className="text-xs font-mono text-blue-600 select-none">
          📢 Ad Slot: <strong>{slot}</strong> &nbsp;·&nbsp; format={format}
          &nbsp;·&nbsp; [dev preview]
        </span>
      </div>
    );
  }

  // ── Production ad unit ───────────────────────────────────────────────────
  return (
    <ins
      ref={adRef}
      className={`adsbygoogle ${className}`}
      style={{ display: "block", ...style }}
      data-ad-client={CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? "true" : "false"}
    />
  );
}

