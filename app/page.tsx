import Link from "next/link";
import ToolCard from "@/src/components/ToolCard";
import { tools } from "@/src/config/toolsConfig";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* ── Hero Section ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
        {/* Decorative background elements */}
        <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-indigo-100/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-0 h-[400px] w-[400px] rounded-full bg-violet-100/30 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-4 py-1.5 text-sm font-medium text-indigo-700 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
            100% Free — No signup required
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            File tools that{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              just work
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-500 sm:text-xl">
            Compress, convert, and resize files instantly. No account needed,
            no limits, no hassle — just drag, drop, and download.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#tools"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:shadow-indigo-300 hover:brightness-110"
              id="hero-cta"
            >
              Explore Tools
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </a>
            <Link
              href="/compress-pdf"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              Try PDF Compressor
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">6</div>
              <div className="mt-0.5 text-sm text-slate-400">Free Tools</div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">∞</div>
              <div className="mt-0.5 text-sm text-slate-400">No File Limits</div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900">0</div>
              <div className="mt-0.5 text-sm text-slate-400">Signup Required</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tools Grid ──────────────────────────────────────────────── */}
      <section id="tools" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              All the tools you need
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-slate-500">
              Pick a tool below and get started in seconds. Every tool is free and works
              right in your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────── */}
      <section className="border-t border-slate-100 bg-slate-50/50 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              How it works
            </h2>
            <p className="mt-3 text-base text-slate-500">
              Three simple steps to process any file
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Upload",
                desc: "Drag & drop your file or click to browse. We support all common file formats.",
                icon: "📤",
              },
              {
                step: "2",
                title: "Process",
                desc: "Click the process button and wait a few seconds. We handle the rest.",
                icon: "⚡",
              },
              {
                step: "3",
                title: "Download",
                desc: "Your processed file is ready to download. No signup, no watermarks.",
                icon: "📥",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-slate-200/50">
                  {item.icon}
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
    </div>
  );
}
