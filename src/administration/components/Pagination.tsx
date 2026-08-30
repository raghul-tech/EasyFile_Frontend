"use client";

// =============================================================================
// EasyFile Administration — Reusable Pagination Component
// =============================================================================
// Renders page count info, rows-per-page selector, and numbered page buttons
// (1, 2, 3, 4, ...) with Previous/Next controls.

interface PaginationProps {
  count: number;
  currentPage: number;
  pageSize: number;
  isLoading: boolean;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newSize: number) => void;
  /** Optional HTML id prefix for accessibility */
  idPrefix?: string;
}

export default function Pagination({
  count,
  currentPage,
  pageSize,
  isLoading,
  onPageChange,
  onPageSizeChange,
  idPrefix = "admin",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const startItem = count === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, count);

  /**
   * Helper to generate a visible pagination array:
   * e.g., [1, 2, 3, '...', 10] or [1, '...', 4, 5, 6, '...', 10]
   */
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];

    // Always include page 1
    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    // Window around current page
    const startWindow = Math.max(2, currentPage - 1);
    const endWindow = Math.min(totalPages - 1, currentPage + 1);

    for (let p = startWindow; p <= endWindow; p++) {
      if (!pages.includes(p)) {
        pages.push(p);
      }
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    // Always include last page
    if (!pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/60 text-xs text-slate-500">
      {/* Left — Total Count & Page summary */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500">
        <span>Total</span>
        <span className="font-semibold text-slate-900">{count}</span>
        <span>records</span>
        <span className="mx-1.5 text-slate-300">•</span>
        <span>Page</span>
        <span className="font-semibold text-slate-900">{currentPage}</span>
        <span>of</span>
        <span className="font-semibold text-slate-900">{totalPages}</span>
      </div>

      {/* Right — Numbered Pagination Buttons */}
      <div className="flex items-center gap-1">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1 || isLoading}
          className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Previous Page"
          id={`${idPrefix}-prev-page-btn`}
          aria-label="Previous Page"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Numbered Page Buttons (e.g., 1, 2, 3, 4...) */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="inline-flex items-center justify-center h-8 w-6 text-slate-400 text-xs font-semibold select-none"
                >
                  …
                </span>
              );
            }

            const pageNum = Number(p);
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                disabled={isLoading}
                className={`inline-flex items-center justify-center h-8 min-w-[32px] px-2 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300"
                } disabled:opacity-50`}
                id={`${idPrefix}-page-btn-${pageNum}`}
                aria-current={isActive ? "page" : undefined}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || isLoading}
          className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Next Page"
          id={`${idPrefix}-next-page-btn`}
          aria-label="Next Page"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

