"use client";

// =============================================================================
// EasyFile Administration — Activity Log Table
// =============================================================================
// Metadata-driven table that renders columns from `/table-meta`, with status
// badges, tool slug pills, formatted dates, S.No column, and a detail action.

import type { ActivityLogItem, ActivityLogTableMeta } from "../types/activityLog";
import Pagination from "./Pagination";

interface ActivityLogTableProps {
  logs: ActivityLogItem[];
  meta: ActivityLogTableMeta | null;
  count: number;
  currentPage: number;
  pageSize: number;
  isLoading: boolean;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newSize: number) => void;
  onViewDetail: (uuid: string) => void;
}

export default function ActivityLogTable({
  logs,
  meta,
  count,
  currentPage,
  pageSize,
  isLoading,
  onPageChange,
  onPageSizeChange,
  onViewDetail,
}: ActivityLogTableProps) {
  const columnsMap = meta?.columns || {};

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

  const getCellValue = (log: ActivityLogItem, columnKey: string) => {
    if (columnKey === "created") return formatDate(log.created);

    const val = (log as any)[columnKey];
    if (val === null || val === undefined || val === "") return "—";
    return String(val);
  };

  const getSerialNo = (index: number) =>
    (currentPage - 1) * pageSize + index + 1;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
      {/* Table Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-slate-200/80 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/60">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Activity Log Records</h2>
            <p className="text-xs text-slate-500">
              Total <span className="font-bold text-slate-900">{count}</span> log entries recorded
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-3.5 px-4 text-center w-14">S.No</th>
              {Object.entries(columnsMap).map(([colKey, colLabel]) => (
                <th key={colKey} scope="col" className="py-3.5 px-4">
                  {colLabel}
                </th>
              ))}
              <th scope="col" className="py-3.5 px-4 text-center w-20">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {isLoading ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-4 px-4 text-center">
                    <div className="h-3.5 w-6 mx-auto rounded bg-slate-200" />
                  </td>
                  {Object.keys(columnsMap).map((colKey) => (
                    <td key={colKey} className="py-4 px-4">
                      <div className="h-3.5 w-20 rounded bg-slate-100" />
                    </td>
                  ))}
                  <td className="py-4 px-4 text-center">
                    <div className="h-3.5 w-6 mx-auto rounded bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : logs.length === 0 ? (
              <tr>
                <td
                  colSpan={Object.keys(columnsMap).length + 2}
                  className="py-12 text-center text-slate-500"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-700">No activity log records found</p>
                  <p className="mt-1 text-xs text-slate-500">Adjust filters or check back later.</p>
                </td>
              </tr>
            ) : (
              logs.map((log, index) => (
                <tr
                  key={log.uuid || log.id}
                  className="transition-colors hover:bg-slate-50/60"
                >
                  {/* S.No */}
                  <td className="py-4 px-4 text-center text-xs font-medium text-slate-400">
                    {getSerialNo(index)}
                  </td>

                  {/* Dynamic Columns */}
                  {Object.keys(columnsMap).map((colKey) => {
                    // Status Badge
                    if (colKey === "status") {
                      const isSuccess = log.status === "success";
                      return (
                        <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                              isSuccess
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                                : "bg-red-50 text-red-700 ring-1 ring-red-200/70"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSuccess ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            {isSuccess ? "Success" : "Failed"}
                          </span>
                        </td>
                      );
                    }

                    // Tool Slug Pill
                    if (colKey === "tool_slug") {
                      return (
                        <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/60">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {log.tool_slug}
                          </span>
                        </td>
                      );
                    }

                    // Email — show with icon or anonymous
                    if (colKey === "email") {
                      return (
                        <td key={colKey} className="py-4 px-4 whitespace-nowrap">
                          {log.email ? (
                            <span className="text-xs text-slate-700 font-medium">{log.email}</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 italic">
                              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Anonymous
                            </span>
                          )}
                        </td>
                      );
                    }

                    // Created — formatted date
                    if (colKey === "created") {
                      return (
                        <td key={colKey} className="py-4 px-4 whitespace-nowrap text-xs text-slate-600">
                          {formatDate(log.created)}
                        </td>
                      );
                    }

                    // Generic
                    return (
                      <td key={colKey} className="py-4 px-4 whitespace-nowrap text-slate-600 text-xs">
                        {getCellValue(log, colKey)}
                      </td>
                    );
                  })}

                  {/* View Detail Action */}
                  <td className="py-4 px-4 text-center">
                    <button
                      onClick={() => onViewDetail(log.uuid)}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      title="View full log detail"
                      id={`view-detail-${log.uuid}`}
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <Pagination
        count={count}
        currentPage={currentPage}
        pageSize={pageSize}
        isLoading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        idPrefix="activity"
      />
    </div>
  );
}
