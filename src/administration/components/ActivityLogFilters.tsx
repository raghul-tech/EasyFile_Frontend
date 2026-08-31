"use client";

import { useEffect, useRef, useState } from "react";

// =============================================================================
// EasyFile Administration — Activity Log Filters
// =============================================================================
// Metadata-driven filter toolbar for the activity log table. All filter
// options and sort choices come from the backend `/table-meta` response.

import type { ActivityLogTableMeta, ActivityLogQueryParams } from "../types/activityLog";

interface ActivityLogFiltersProps {
  meta: ActivityLogTableMeta | null;
  filters: ActivityLogQueryParams;
  onChange: (newFilters: ActivityLogQueryParams) => void;
  onReset: () => void;
  isLoading?: boolean;
  /** Hide the email filter when viewing logs for a specific user */
  hideUserFilters?: boolean;
}

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  id: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

function FilterSelect({ id, value, options, onChange, className = "" }: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!selectRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={selectRef} className={`relative ${className}`}>
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-3 pr-2 text-left text-xs text-slate-800 transition-all hover:border-slate-300 hover:bg-white focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
      >
        <span className="truncate">{selectedOption?.label}</span>
        <svg className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10" role="listbox" aria-labelledby={id}>
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                type="button"
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${isSelected ? "bg-indigo-50 font-semibold text-indigo-700" : "text-slate-700 hover:bg-slate-100"}`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m5 12 4 4L19 6" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ActivityLogFilters({
  meta,
  filters,
  onChange,
  onReset,
  isLoading = false,
  hideUserFilters = false,
}: ActivityLogFiltersProps) {
  const filterData = meta?.filter_data || {};
  const sortByOptions = meta?.sort_by || {};

  const handleFieldChange = (key: keyof ActivityLogQueryParams, value: any) => {
    onChange({
      ...filters,
      [key]: value,
      page: 1,
    });
  };

  const hasActiveFilters =
    !!filters.search ||
    !!filters.status ||
    !!filters.tool_slug ||
    !!filters.file_format ||
    !!filters.email ||
    !!filters.ip_address ||
    !!filters.anonymous_id ||
    !!filters.location;

  // Build filter dropdowns dynamically from metadata
  const renderFilterSelect = (
    filterKey: string,
    label: string,
    paramKey: keyof ActivityLogQueryParams,
    allLabel: string,
    htmlId: string
  ) => {
    const options = filterData[filterKey] || [];
    if (options.length === 0) return null;

    return (
      <div key={filterKey}>
        <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
          {label}
        </label>
        <FilterSelect
            value={(filters[paramKey] as string) || ""}
            id={htmlId}
            onChange={(value) => handleFieldChange(paramKey, value)}
            options={[
              { value: "", label: allLabel },
              ...options.map((option: { id: string; identity: string }) => ({ value: option.id, label: option.identity })),
            ]}
          />
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Top Bar: Search + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={filters.search || ""}
              onChange={(e) => handleFieldChange("search", e.target.value)}
              placeholder="Search by email, file name, tool slug…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              id="activity-log-search-input"
            />
            {filters.search && (
              <button
                onClick={() => handleFieldChange("search", "")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Sort selector */}
          {Object.keys(sortByOptions).length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="activity-sort-by-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                Sort By:
              </label>
              <FilterSelect
                  id="activity-sort-by-select"
                  value={filters.sort_by || "-created"}
                  onChange={(value) => handleFieldChange("sort_by", value)}
                  options={Object.entries(sortByOptions).map(([value, label]) => ({ value, label }))}
                  className="min-w-44"
                />
            </div>
          )}
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-3 border-t border-slate-100">
          {renderFilterSelect("status", "Status", "status", "All Status", "activity-filter-status")}
          {renderFilterSelect("tool_slug", "Tool", "tool_slug", "All Tools", "activity-filter-tool")}
          {renderFilterSelect("file_format", "File Format", "file_format", "All Formats", "activity-filter-format")}

          {!hideUserFilters &&
            renderFilterSelect("email", "Email", "email", "All Emails", "activity-filter-email")}

          {renderFilterSelect("ip_address", "IP Address", "ip_address", "All IPs", "activity-filter-ip")}
          {renderFilterSelect("anonymous_id", "Anonymous ID", "anonymous_id", "All Anonymous", "activity-filter-anon")}
          {renderFilterSelect("location", "Location", "location", "All Locations", "activity-filter-location")}

          {/* Reset Filters */}
          <div className="flex items-end justify-end">
            <button
              onClick={onReset}
              disabled={!hasActiveFilters || isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 px-3.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
              id="activity-reset-filters-btn"
            >
              <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Reset Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

