import GoogleAdUnit from "@/src/components/GoogleAdUnit";

interface AdSidebarLayoutProps {
  children: React.ReactNode;
  /** AdSense slot ID for the left/right sidebar tall ads */
  sidebarSlot?: string;
  /** AdSense slot ID for the mobile horizontal banner */
  mobileSlot?: string;
}

const DEFAULT_SIDEBAR_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT_ID || "9811653209";
const DEFAULT_MOBILE_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_MOBILE_SLOT_ID || "9811653209";

/**
 * AdSidebarLayout — wraps any page content with sticky sidebar ads on wide desktop screens
 * and a horizontal banner ad below the content on smaller screens and mobile.
 *
 * Wide screens (≥1536px / 2xl): Left & right sticky 160px skyscraper ads in the side gutters.
 * Laptop & mobile (<1536px): Horizontal banner ad placed below page content (prevents accidental overlap).
 *
 * Usage:
 *   <AdSidebarLayout>
 *     <main>{children}</main>
 *   </AdSidebarLayout>
 */
export default function AdSidebarLayout({
  children,
  sidebarSlot = DEFAULT_SIDEBAR_SLOT,
  mobileSlot = DEFAULT_MOBILE_SLOT,
}: AdSidebarLayoutProps) {
  return (
    <>
      {/* ── Desktop: 3-column layout with sticky sidebar ads ─────────────── */}
      <div className="relative w-full">
        {/* Left sidebar — visible on wide screens (2xl) where gutters > 160px */}
        <aside
          aria-label="Advertisement"
          className="hidden 2xl:flex fixed left-4 top-1/2 -translate-y-1/2 w-[160px] flex-col items-center gap-2 z-10"
          style={{ maxHeight: "600px" }}
        >
          <span className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 select-none">
            Advertisement
          </span>
          <GoogleAdUnit
            slot={sidebarSlot}
            format="vertical"
            responsive={false}
            className="w-[160px]"
            style={{ width: "160px", minHeight: "600px" }}
          />
        </aside>

        {/* Right sidebar — visible on wide screens (2xl) where gutters > 160px */}
        <aside
          aria-label="Advertisement"
          className="hidden 2xl:flex fixed right-4 top-1/2 -translate-y-1/2 w-[160px] flex-col items-center gap-2 z-10"
          style={{ maxHeight: "600px" }}
        >
          <span className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 select-none">
            Advertisement
          </span>
          <GoogleAdUnit
            slot={sidebarSlot}
            format="vertical"
            responsive={false}
            className="w-[160px]"
            style={{ width: "160px", minHeight: "600px" }}
          />
        </aside>

        {/* Main content — unchanged width and centering */}
        <div className="w-full">{children}</div>
      </div>

      {/* ── Laptop & Mobile: Horizontal banner below content ──────────────── */}
      <div className="2xl:hidden w-full px-4 py-6">
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 select-none">
            Advertisement
          </span>
          <GoogleAdUnit
            slot={mobileSlot}
            format="horizontal"
            responsive
            className="w-full max-w-2xl"
          />
        </div>
      </div>
    </>
  );
}

