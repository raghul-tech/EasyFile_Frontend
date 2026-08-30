"use client";

import type { AdminTableMeta, AdminUserListQueryParams } from "../types/admin";

interface UserTableFiltersProps {
  meta: AdminTableMeta | null;
  filters: AdminUserListQueryParams;
  onChange: (newFilters: AdminUserListQueryParams) => void;
  onReset: () => void;
  isLoading?: boolean;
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
    !!filters.sort_by ||
    !!filters.ordering;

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
            <select
              id="admin-sort-by-select"
              value={filters.sort_by || filters.ordering || "-created"}
              onChange={(e) => {
                handleFieldChange("sort_by", e.target.value);
                handleFieldChange("ordering", e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 cursor-pointer"
            >
              {Object.entries(sortByOptions).map(([key, label]) => (
                <option key={key} value={key} className="bg-white text-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-3 border-t border-slate-100">
          {/* User Role Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              User Role
            </label>
            <select
              value={filters.user_role || ""}
              onChange={(e) => handleFieldChange("user_role", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 cursor-pointer"
              id="admin-filter-role-select"
            >
              <option value="" className="bg-white text-slate-500">All Roles</option>
              {userRoleOptions.map((role) => (
                <option key={role.id} value={role.id} className="bg-white text-slate-800">
                  {role.identity}
                </option>
              ))}
            </select>
          </div>

          {/* Auth Provider Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              Auth Provider
            </label>
            <select
              value={filters.auth_provider || ""}
              onChange={(e) => handleFieldChange("auth_provider", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 cursor-pointer"
              id="admin-filter-provider-select"
            >
              <option value="" className="bg-white text-slate-500">All Auth Providers</option>
              {authProviderOptions.map((provider) => (
                <option key={provider.id} value={provider.id} className="bg-white text-slate-800">
                  {provider.identity}
                </option>
              ))}
            </select>
          </div>

          {/* Is Deleted Status Filter */}
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider uppercase text-slate-500">
              Account Status
            </label>
            <select
              value={filters.is_deleted !== undefined ? String(filters.is_deleted) : ""}
              onChange={(e) => handleFieldChange("is_deleted", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 cursor-pointer"
              id="admin-filter-deleted-select"
            >
              <option value="" className="bg-white text-slate-500">All Accounts</option>
              <option value="false" className="bg-white text-emerald-700 font-medium">Active Accounts Only</option>
              <option value="true" className="bg-white text-red-700 font-medium">Deleted Accounts Only</option>
            </select>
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
