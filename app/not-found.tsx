import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 - Page Not Found | EasyFile",
  description: "The page you are looking for does not exist or has been moved.",
};

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-6 text-center shadow-xl shadow-slate-200/50 backdrop-blur-md sm:p-12">
        {/* Background glow effects */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-100/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-100/60 blur-3xl"
        />

        <div className="relative flex flex-col items-center">
          {/* 404 Large Gradient Badge */}
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 ring-8 ring-indigo-50/50 shadow-inner">
            <span className="text-3xl font-extrabold tracking-tight">404</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Page Not Found
          </h1>
          <p className="mt-3 max-w-md text-sm text-slate-500 sm:text-base">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been removed, renamed, or never existed.
          </p>

          {/* Quick Helpful Navigation Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-all hover:brightness-110 hover:shadow-md"
              id="not-found-home-btn"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Back to Home
            </Link>

            <Link
              href="/convert-image"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300"
              id="not-found-tools-btn"
            >
              <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Explore Tools
            </Link>
          </div>

          {/* Quick tool pills */}
          <div className="mt-10 border-t border-slate-100 pt-6 w-full max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Popular Tools
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-xs">
              <Link
                href="/convert-image"
                className="rounded-lg bg-slate-50 px-3 py-1.5 font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200/60"
              >
                Convert Image
              </Link>
              <Link
                href="/compress-image"
                className="rounded-lg bg-slate-50 px-3 py-1.5 font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200/60"
              >
                Compress Image
              </Link>
              <Link
                href="/compress-pdf"
                className="rounded-lg bg-slate-50 px-3 py-1.5 font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200/60"
              >
                Compress PDF
              </Link>
              <Link
                href="/excel-to-pdf"
                className="rounded-lg bg-slate-50 px-3 py-1.5 font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200/60"
              >
                Excel to PDF
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
