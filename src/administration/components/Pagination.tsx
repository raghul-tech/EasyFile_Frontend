"use client";

// =============================================================================
// EasyFile Administration — Reusable Pagination Component
// =============================================================================
// Shared footer for all admin tables — renders page info, rows-per-page
// selector, and Previous/Next navigation buttons.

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
  const totalPages = Math.ceil(count / pageSize) || 1;
  const startItem = count === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, count);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/60 text-xs text-slate-500">
      {/* Left — Page Info */}
      <div className="flex items-center gap-4">
        <span>
          Showing{" "}
          <span className="font-semibold text-slate-900">{startItem}</span>
          {" – "}
          <span className="font-semibold text-slate-900">{endItem}</span>
          {" of "}
          <span className="font-semibold text-slate-900">{count}</span>
        </span>

        {/* Rows per page */}
        <div className="flex items-center gap-1.5">
          <label
            htmlFor={`${idPrefix}-page-size-select`}
            className="text-xs font-medium text-slate-500 whitespace-nowrap"
          >
            Rows:
          </label>
          <div className="relative">
            <select
              id={`${idPrefix}-page-size-select`}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-2 pr-7 text-xs font-medium text-slate-700 shadow-xs focus:border-indigo-400 focus:outline-none cursor-pointer bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%2364748b%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M5.293%207.293a1%201%200%20011.414%200L10%2010.586l3.293-3.293a1%201%200%2011%201.414%201.414l-4%204a1%201%200%2001-1.414%200l-4-4a1%201%200%20010-1.414z%22%20clip-rule%3D%22evenodd%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_4px_center] bg-[size:14px_14px] bg-no-repeat"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right — Page Navigation */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 mr-1">
          Page{" "}
          <span className="font-semibold text-slate-700">{currentPage}</span>
          {" / "}
          <span className="font-semibold text-slate-700">{totalPages}</span>
        </span>

        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1 || isLoading}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          id={`${idPrefix}-prev-page-btn`}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Previous
        </button>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || isLoading}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          id={`${idPrefix}-next-page-btn`}
        >
          Next
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
