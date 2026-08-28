import Link from "next/link";
import HomeToolsExplorer from "@/src/components/HomeToolsExplorer";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-white">
      {/* ── 1. Hero Section (Clean, Modern Engineering Aesthetic) ────── */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50/90 via-white to-white px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12">
        {/* Subtle grid pattern overlay */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-60 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Status Badge */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50/70 px-3.5 py-1 text-xs font-semibold text-indigo-800 backdrop-blur-xs">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            100% Free • No Signup Required • Client-First Privacy
          </div>

          {/* Headline */}
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Free online file tools for{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
              everyday workflows
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">
            Compress, convert, and resize your documents and images instantly in your browser.
            Fast processing, zero watermarks, and complete privacy.
          </p>

          {/* Trust Value Chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 shadow-xs">
              <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              In-Memory Security
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 shadow-xs">
              <svg className="h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Zero Server Queues
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 shadow-xs">
              <svg className="h-4 w-4 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Original Quality Preserved
            </span>
          </div>

          {/* Downwards Scroll Trigger Button */}
          <div className="mt-8 flex justify-center">
            <a
              href="#tools"
              aria-label="Explore all tools"
              className="group inline-flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-400 transition-colors hover:text-indigo-600"
            >
              <span>Explore tools below</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs transition-all duration-200 group-hover:border-indigo-300 group-hover:bg-indigo-50/80 group-hover:shadow-sm">
                <svg
                  className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-indigo-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ── 2. Interactive Tools Explorer Section ────────────────────── */}
      <section id="tools" className="scroll-mt-16 bg-white px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                All Available Tools
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Select a tool to compress, convert, or resize files in seconds.
              </p>
            </div>
          </div>

          {/* Interactive filter & search explorer */}
          <HomeToolsExplorer />
        </div>
      </section>

      {/* ── 3. Why Choose EasyFile (Feature Grid) ────────────────────── */}
      <section className="border-t border-slate-100 bg-slate-50/60 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Engineered for simplicity and speed
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
              Everything you need to optimize files quickly without complicated software or accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Strict Privacy",
                description:
                  "Files are processed in-memory and never stored on persistent storage or shared.",
                svgPath:
                  "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                gradient: "from-emerald-500 to-teal-600",
              },
              {
                title: "Instant Speed",
                description:
                  "Optimized processing pipelines ensure fast delivery without queue wait times.",
                svgPath: "M13 10V3L4 14h7v7l9-11h-7z",
                gradient: "from-indigo-500 to-violet-600",
              },
              {
                title: "Crisp Quality",
                description:
                  "Maintain sharp resolution, readable fonts, and exact aspect ratios across all outputs.",
                svgPath:
                  "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
                gradient: "from-blue-500 to-cyan-500",
              },
              {
                title: "100% Free Forever",
                description:
                  "Zero subscriptions, zero paywalls, and no watermarks on any processed files.",
                svgPath:
                  "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
                gradient: "from-violet-500 to-purple-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-md"
              >
                <div
                  className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-xs`}
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.svgPath} />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. How It Works Section ──────────────────────────────────── */}
      <section className="border-t border-slate-100 bg-white px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Three simple steps
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-500">
              How easy file processing works on EasyFile
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Upload File",
                desc: "Drag & drop your document or image. We support PDF, XLSX, JPG, PNG, and WebP.",
                gradient: "from-indigo-500 to-violet-600",
                svgPath: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
              },
              {
                step: "2",
                title: "Configure & Process",
                desc: "Choose compression level, dimension presets, or target format with a single click.",
                gradient: "from-emerald-500 to-teal-600",
                svgPath: "M13 10V3L4 14h7v7l9-11h-7z",
              },
              {
                step: "3",
                title: "Instant Download",
                desc: "Your processed file is ready immediately with zero watermark and no signup required.",
                gradient: "from-blue-500 to-cyan-500",
                svgPath: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center text-center">
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-md shadow-slate-200`}
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.svgPath} />
                  </svg>
                </div>
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Step {item.step}
                </div>
                <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Quick CTA Banner ──────────────────────────────────────── */}
      <section className="border-t border-slate-100 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 px-4 py-12 text-white sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Start processing your files now
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-indigo-200">
            No registration, no installation, and completely free of charge.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#tools"
              className="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-indigo-900 shadow-md transition-all hover:bg-indigo-50 hover:shadow-lg active:scale-95"
            >
              Browse All Tools
            </a>
            <Link
              href="/compress-pdf"
              className="rounded-xl border border-indigo-400/40 bg-indigo-800/40 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-indigo-700/50"
            >
              Try Compress PDF →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
