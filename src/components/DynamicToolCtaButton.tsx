"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { tools, type ToolConfig } from "@/src/config/toolsConfig";

export default function DynamicToolCtaButton() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (isHovered || tools.length === 0) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % tools.length);
        setIsTransitioning(false);
      }, 200);
    }, 2800);

    return () => clearInterval(interval);
  }, [isHovered]);

  const activeTool: ToolConfig = tools[currentIndex] || tools[0];

  return (
    <Link
      href={`/${activeTool.slug}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      id="dynamic-cta-tool-button"
      className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl border border-indigo-400/40 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white shadow-xs backdrop-blur-md transition-all duration-200 hover:border-indigo-300 hover:bg-white/20 hover:shadow-lg active:scale-95"
    >
      {/* Animated icon container */}
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-lg bg-gradient-to-br ${activeTool.gradient} text-white shadow-xs transition-all duration-200 ${
          isTransitioning ? "scale-75 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <svg
          className="h-3 w-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={activeTool.svgIconPath}
          />
        </svg>
      </span>

      {/* Animated Tool Name */}
      <span
        className={`inline-flex items-center gap-1.5 transition-all duration-200 ${
          isTransitioning
            ? "-translate-y-1 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <span>Try {activeTool.name}</span>
        {activeTool.badge && (
          <span className="hidden rounded-full bg-white/20 px-1.5 py-0.2 text-[10px] font-medium text-indigo-100 sm:inline-block">
            {activeTool.badge}
          </span>
        )}
      </span>

      {/* Arrow Indicator */}
      <svg
        className="h-3.5 w-3.5 text-indigo-200 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14 5l7 7m0 0l-7 7m7-7H3"
        />
      </svg>
    </Link>
  );
}
