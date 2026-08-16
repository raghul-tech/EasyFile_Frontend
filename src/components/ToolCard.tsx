import Link from "next/link";
import type { ToolConfig } from "@/src/config/toolsConfig";

interface ToolCardProps {
  tool: ToolConfig;
}

export default function ToolCard({ tool }: ToolCardProps) {
  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50"
      id={`tool-card-${tool.slug}`}
    >
      {/* Gradient accent bar */}
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tool.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* Icon */}
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.gradient} shadow-sm transition-transform duration-300 group-hover:scale-110`}
      >
        {tool.svgIconPath ? (
          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.svgIconPath} />
          </svg>
        ) : (
          <span className="text-2xl drop-shadow-sm">{tool.icon}</span>
        )}
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-slate-900">{tool.name}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">
        {tool.description}
      </p>

      {/* Arrow indicator */}
      <div className="mt-4 flex items-center gap-1 text-sm font-medium text-indigo-600 opacity-0 transition-all duration-300 group-hover:opacity-100">
        Use tool
        <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
