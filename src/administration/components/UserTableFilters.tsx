"use client";

import { useEffect, useRef, useState } from "react";

import type { AdminTableMeta, AdminUserListQueryParams } from "../types/admin";

interface UserTableFiltersProps {
  meta: AdminTableMeta | null;
  filters: AdminUserListQueryParams;
  onChange: (newFilters: AdminUserListQueryParams) => void;
  onReset: () => void;
  isLoading?: boolean;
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

export default function UserTableFilters({
  meta,
  filters,
  onChange,
  onReset,
  isLoading = false,
}: UserTableFiltersProps) {
  const userRoleOptions = meta?.filter_data?.user_role || [];
  const authProviderOptions = meta?.filter_data?.auth_provider || [];
  const sortByOptions = meta?.sort_by || {};

  const handleFieldChange = (key: keyof AdminUserListQueryParams, value: any) => {
    onChange({
      ...filters,
      [key]: value,
      page: 1, // Reset to page 1 on filter change
    });
  };

  const hasActiveFilters =
    !!filters.search ||
    !!filters.user_role ||
    !!filters.auth_provider ||
    (filters.is_deleted !== undefined && filters.is_deleted !== "") ||
    !!filters.sort_by;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Top Bar: Search Input & Sort Selector */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Box */}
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
              placeholder="Search by name, email, or username…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              id="admin-user-search-input"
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
          <div className="flex items-center gap-2">
            <label htmlFor="admin-sort-by-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Sort By:
            </label>
            <FilterSelect
                id="admin-sort-by-select"
                value={filters.sort_by || "-created"}
                onChange={(value) => handleFieldChange("sort_by", value)}
                options={Object.entries(sortByOptions).map(([value, label]) => ({ value, label }))}
                className="min-w-44"
              />
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-3 border-t border-slate-100">
          {/* User Role Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              User Role
            </label>
            <FilterSelect
              value={filters.user_role || ""}
              id="admin-filter-role-select"
              onChange={(value) => handleFieldChange("user_role", value)}
              options={[{ value: "", label: "All Roles" }, ...userRoleOptions.map((role) => ({ value: role.id, label: role.identity }))]}
            />
          </div>

          {/* Auth Provider Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              Auth Provider
            </label>
            <FilterSelect
              value={filters.auth_provider || ""}
              id="admin-filter-provider-select"
              onChange={(value) => handleFieldChange("auth_provider", value)}
              options={[{ value: "", label: "All Auth Providers" }, ...authProviderOptions.map((provider) => ({ value: provider.id, label: provider.identity }))]}
            />
          </div>

          {/* Is Deleted Status Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              Account Status
            </label>
            <FilterSelect
              value={filters.is_deleted !== undefined ? String(filters.is_deleted) : ""}
              id="admin-filter-deleted-select"
              onChange={(value) => handleFieldChange("is_deleted", value)}
              options={[
                { value: "", label: "All Accounts" },
                { value: "false", label: "Active Accounts Only" },
                { value: "true", label: "Deleted Accounts Only" },
              ]}
            />
          </div>

          {/* Reset Filters & Action */}
          <div className="flex items-end justify-end">
            <button
              onClick={onReset}
              disabled={!hasActiveFilters || isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 px-3.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
              id="admin-reset-filters-btn"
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

