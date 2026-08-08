import Link from "next/link";
import { tools } from "@/src/config/toolsConfig";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/60 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs text-white">
                E
              </span>
              EasyFile
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Free file utility tools. Compress, convert, and resize your files instantly — no signup required.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Tools</h3>
            <ul className="mt-3 space-y-2">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="text-sm text-slate-500 transition-colors hover:text-indigo-600"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Company</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <span className="text-sm text-slate-400">About (coming soon)</span>
              </li>
              <li>
                <span className="text-sm text-slate-400">Privacy (coming soon)</span>
              </li>
              <li>
                <span className="text-sm text-slate-400">Terms (coming soon)</span>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/login" className="text-sm text-slate-500 transition-colors hover:text-indigo-600">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/signup" className="text-sm text-slate-500 transition-colors hover:text-indigo-600">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} EasyFile. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
