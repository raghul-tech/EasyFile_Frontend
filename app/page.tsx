import Link from "next/link";
import ToolCard from "@/src/components/ToolCard";
import { tools } from "@/src/config/toolsConfig";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* ── Compact Hero + Tools (above the fold) ─────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-4 pt-10 pb-0 sm:px-6 sm:pt-14">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-32 right-0 h-[400px] w-[400px] rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-0 h-[300px] w-[300px] rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-4 py-1.5 text-sm font-medium text-indigo-700 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
            100% Free — No signup required
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            File tools that{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              just work
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
            Compress, convert, and resize files instantly — drag, drop, and
            download. No account needed.
          </p>

          {/* Quick stats row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {[
              { value: String(tools.length), label: "Free Tools" },
              { value: "∞", label: "No File Limits" },
              { value: "0", label: "Signup Required" },
            ].map((stat, i, arr) => (
              <div key={stat.label} className="flex items-center gap-6 sm:gap-10">
                <div className="text-center">
                  <div className="text-xl font-bold text-slate-900">{stat.value}</div>
                  <div className="mt-0.5 text-xs text-slate-400">{stat.label}</div>
                </div>
                {i < arr.length - 1 && <div className="h-7 w-px bg-slate-200" />}
              </div>
            ))}
          </div>
        </div>

        {/* Down arrow hint */}
        <div className="mt-6 flex justify-center">
          <div className="flex flex-col items-center gap-1 text-slate-300">
            <div className="h-5 w-px bg-slate-200" />
            <svg className="h-4 w-4 animate-bounce text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── Tools Grid (immediately visible on load) ──────────────────── */}
      <section id="tools" className="scroll-mt-16 bg-white px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                All tools
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pick a tool and get started in seconds — all free, all instant.
              </p>
            </div>
            <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 sm:inline-flex">
              {tools.length} tools available
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────── */}
      <section className="border-t border-slate-100 bg-slate-50/50 px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Three simple steps to process any file
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Upload",
                desc: "Drag & drop your file or click to browse. We support all common file formats.",
                gradient: "from-indigo-500 to-violet-600",
                svgPath: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
              },
              {
                step: "2",
                title: "Process",
                desc: "Click the process button and wait a few seconds. We handle the rest.",
                gradient: "from-emerald-500 to-teal-600",
                svgPath: "M13 10V3L4 14h7v7l9-11h-7z",
              },
              {
                step: "3",
                title: "Download",
                desc: "Your processed file is ready to download. No signup, no watermarks.",
                gradient: "from-blue-500 to-cyan-500",
                svgPath: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} shadow-md`}>
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.svgPath} />
                  </svg>
                </div>
                <div className="mb-1 text-xs font-bold uppercase tracking-wider text-indigo-500">
                  Step {item.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────── */}
      <section className="border-t border-slate-100 bg-gradient-to-br from-indigo-600 to-violet-600 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to get started?
          </h2>
          <p className="mt-2 text-base text-indigo-200">
            Pick any tool above — it&apos;s completely free.
          </p>
          <a
            href="#tools"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-lg transition-all hover:shadow-xl hover:brightness-105"
          >
            Browse All Tools
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}
