import Link from "next/link";
import type { ToolConfig } from "@/src/config/toolsConfig";

interface ToolCardProps {
  tool: ToolConfig;
}

export default function ToolCard({ tool }: ToolCardProps) {
  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-xl hover:shadow-indigo-100/40"
      id={`tool-card-${tool.slug}`}
    >
      {/* Top subtle highlight */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tool.gradient} opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
      />

      <div>
        <div className="mb-4 flex items-center justify-between">
          {/* Icon */}
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.gradient} shadow-xs transition-transform duration-200 group-hover:scale-105`}
          >
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.svgIconPath} />
            </svg>
          </div>

          {/* Badge */}
          {tool.badge && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-700">
              {tool.badge}
            </span>
          )}
        </div>

        {/* Content */}
        <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-indigo-600">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-500 line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* Action Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-600 group-hover:text-indigo-600">
        <span>Open tool</span>
        <svg
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>
    </Link>
  );
}
