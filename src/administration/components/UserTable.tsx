"use client";

import type { AdminUserItem, AdminTableMeta } from "../types/admin";

interface UserTableProps {
  users: AdminUserItem[];
  meta: AdminTableMeta | null;
  count: number;
  currentPage: number;
  pageSize: number;
  isLoading: boolean;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newSize: number) => void;
}

export default function UserTable({
  users,
  meta,
  count,
  currentPage,
  pageSize,
  isLoading,
  onPageChange,
  onPageSizeChange,
}: UserTableProps) {
  const columnsMap = meta?.columns || {};
  const totalPages = Math.ceil(count / pageSize) || 1;

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return dateStr;
    }
  };

  const getCellValue = (user: AdminUserItem, columnKey: string) => {
    if (columnKey === "user_role.identity") {
      if (typeof user.user_role === "object" && user.user_role !== null) {
        return user.user_role.identity || user.user_role.id;
      }
      return user.user_role || "User";
    }

    if (columnKey === "auth_provider.identity") {
      if (user.auth_provider && typeof user.auth_provider === "object") {
        return user.auth_provider.identity || user.auth_provider.id;
      }
      return "Email";
    }

    if (columnKey === "last_login") {
      return formatDate(user.last_login);
    }

    if (columnKey === "created") {
      return formatDate(user.created);
    }

    if (columnKey === "is_deleted") {
      return user.is_deleted ? "Deleted" : "Active";
    }

    const val = (user as any)[columnKey];
    if (val === null || val === undefined || val === "") return "—";
    return String(val);
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
      {/* Table Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-slate-200/80 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/60">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">User Records</h2>
            <p className="text-xs text-slate-500">
              Total <span className="font-bold text-slate-900">{count}</span> users found in database
            </p>
          </div>
        </div>

        {/* Rows per page selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="admin-page-size-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Rows per page:
          </label>
          <select
            id="admin-page-size-select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs font-medium text-slate-700 shadow-xs focus:border-indigo-400 focus:outline-none cursor-pointer"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Table Data */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-3.5 px-4 sm:px-6">User</th>
              {Object.entries(columnsMap).map(([colKey, colLabel]) => {
                if (colKey === "email" || colKey === "full_name" || colKey === "username") return null;
                return (
                  <th key={colKey} scope="col" className="py-3.5 px-4">
                    {colLabel}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {isLoading ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-slate-200" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-28 rounded bg-slate-200" />
                        <div className="h-3 w-36 rounded bg-slate-100" />
                      </div>
                    </div>
                  </td>
                  {Object.keys(columnsMap)
                    .filter((k) => k !== "email" && k !== "full_name" && k !== "username")
                    .map((colKey) => (
                      <td key={colKey} className="py-4 px-4">
                        <div className="h-3.5 w-20 rounded bg-slate-100" />
                      </td>
                    ))}
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(Object.keys(columnsMap).length, 1) + 1}
                  className="py-12 text-center text-slate-500"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-700">No matching user records found</p>
                  <p className="mt-1 text-xs text-slate-500">Adjust filters or search keywords.</p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const roleObj = typeof user.user_role === "object" ? user.user_role : { id: user.user_role, identity: user.user_role };
                const isAdmin = roleObj?.id === "admin";
                const authProviderId = user.auth_provider?.id || "email";

                return (
                  <tr
                    key={user.uuid || user.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    {/* Primary User Info Column */}
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-xs ${
                            isAdmin
                              ? "bg-gradient-to-tr from-purple-600 to-indigo-600"
                              : "bg-gradient-to-tr from-indigo-500 to-violet-600"
                          }`}
                        >
                          {(user.full_name || user.username || user.email || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 truncate">
                              {user.full_name || user.username || "—"}
                            </span>
                            {user.username && user.full_name && (
                              <span className="text-xs text-slate-400 truncate">
                                (@{user.username})
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Metadata Rendered Columns */}
                    {Object.keys(columnsMap).map((colKey) => {
                      if (colKey === "email" || colKey === "full_name" || colKey === "username") return null;

                      // User Role Badge
                      if (colKey === "user_role.identity") {
                        return (
                          <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                isAdmin
                                  ? "bg-purple-50 text-purple-700 ring-1 ring-purple-200/70"
                                  : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${isAdmin ? "bg-purple-500" : "bg-indigo-500"}`} />
                              {roleObj?.identity || (isAdmin ? "Admin" : "User")}
                            </span>
                          </td>
                        );
                      }

                      // Auth Provider Badge
                      if (colKey === "auth_provider.identity") {
                        return (
                          <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200/60">
                              {authProviderId === "google" ? (
                                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
                                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                </svg>
                              ) : (
                                <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              )}
                              {getCellValue(user, colKey)}
                            </span>
                          </td>
                        );
                      }

                      // Is Deleted Status Badge
                      if (colKey === "is_deleted") {
                        return (
                          <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                user.is_deleted
                                  ? "bg-red-50 text-red-700 ring-1 ring-red-200/70"
                                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${user.is_deleted ? "bg-red-500" : "bg-emerald-500"}`} />
                              {user.is_deleted ? "Deleted" : "Active"}
                            </span>
                          </td>
                        );
                      }

                      // Generic Value
                      return (
                        <td key={colKey} className="py-4 px-4 whitespace-nowrap text-slate-600 text-xs">
                          {getCellValue(user, colKey)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/80 bg-slate-50/60 text-xs text-slate-500">
        <div>
          Page <span className="font-semibold text-slate-900">{currentPage}</span> of{" "}
          <span className="font-semibold text-slate-900">{totalPages}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1 || isLoading}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages || isLoading}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
