"use client";

// =============================================================================
// EasyFile Administration — Activity Log Detail Modal
// =============================================================================
// Premium slide-over or modal card displaying detailed log properties,
// file metadata, error tracebacks, and associated user account profiles.

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { fetchActivityLogDetail } from "../services/adminApi";
import type { ActivityLogDetail } from "../types/activityLog";

interface ActivityLogDetailModalProps {
  logUuid: string | null;
  onClose: () => void;
}

export default function ActivityLogDetailModal({
  logUuid,
  onClose,
}: ActivityLogDetailModalProps) {
  const [detail, setDetail] = useState<ActivityLogDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!logUuid) {
      setDetail(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    fetchActivityLogDetail(logUuid)
      .then((res) => {
        if (res && res.data) {
          setDetail(res.data);
        } else {
          setError("No data received for this log entry.");
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to fetch log details.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [logUuid]);

  if (!logUuid) return null;

  const formatBytes = (bytes: number | null | undefined) => {
    if (bytes === null || bytes === undefined) return "—";
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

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
        second: "2-digit",
      }).format(date);
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      {/* Modal Card */}
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200/80 bg-white shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-200/60">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Activity Log Details</h3>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight">{logUuid}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            id="close-log-modal-btn"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-500">
              <svg className="h-7 w-7 animate-spin text-amber-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-xs font-semibold">Retrieving metadata from API…</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700">
              <p className="font-semibold mb-1">Error Loading Detail</p>
              <p>{error}</p>
            </div>
          )}

          {!isLoading && !error && detail && (
            <div className="space-y-6">
              {/* Grid 1: Basic Event Details */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">Event Parameters</h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-slate-100 bg-slate-50/30 p-4 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Tool Function</span>
                    <span className="font-semibold text-slate-800 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100 inline-block">
                      {detail.tool_slug}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Execution Status</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 font-semibold ${
                        detail.status === "success"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                          : "bg-red-50 text-red-700 ring-1 ring-red-200/70"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${detail.status === "success" ? "bg-emerald-500" : "bg-red-500"}`} />
                      {detail.status === "success" ? "Success" : "Failed"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">IP Address</span>
                    <span className="font-medium text-slate-700">{detail.ip_address || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Geographic Location</span>
                    <span className="font-medium text-slate-700">{detail.location || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Status Code</span>
                    <span className="font-medium text-slate-700">{detail.status_code || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Timestamp</span>
                    <span className="font-medium text-slate-700">{formatDate(detail.created)}</span>
                  </div>
                </div>
              </div>

              {/* Grid 2: File Metadata */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">File Attributes</h4>
                <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-100 bg-slate-50/30 p-4 text-xs">
                  <div className="col-span-3 sm:col-span-1">
                    <span className="text-slate-400 block mb-0.5">Filename</span>
                    <span className="font-semibold text-slate-800 truncate block" title={detail.file_name || ""}>
                      {detail.file_name || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Size</span>
                    <span className="font-medium text-slate-700">{formatBytes(detail.file_size)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Format Extension</span>
                    <span className="font-medium text-slate-700 uppercase">{detail.file_format || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Error Message Section if failed */}
              {detail.status !== "success" && detail.error_message && (
                <div className="rounded-xl border border-red-200/60 bg-red-50/50 p-4 text-xs">
                  <span className="text-red-800 font-bold block mb-1">Execution Failure Error</span>
                  <pre className="font-mono text-red-600 bg-white border border-red-100 rounded-lg p-2.5 overflow-x-auto whitespace-pre-wrap">
                    {detail.error_message}
                  </pre>
                </div>
              )}

              {/* Grid 3: Associated User Account Details */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Associated Identity</h4>
                  {detail.user && (
                    <Link
                      href={`/administration/users?search=${encodeURIComponent(detail.user.email)}`}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                      onClick={onClose}
                    >
                      View User in Accounts &rarr;
                    </Link>
                  )}
                </div>
                {detail.user ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-slate-100 bg-slate-50/30 p-4 text-xs">
                    <div>
                      <span className="text-slate-400 block mb-0.5">Full Name</span>
                      <span className="font-semibold text-slate-800">{detail.user.full_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Username</span>
                      <span className="font-semibold text-slate-800">@{detail.user.username}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Email Address</span>
                      <span className="font-medium text-slate-700">{detail.user.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Account Role</span>
                      <span className="font-medium text-slate-700">
                        {typeof detail.user.user_role === "object"
                          ? detail.user.user_role?.identity
                          : detail.user.user_role}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Auth Provider</span>
                      <span className="font-medium text-slate-700 uppercase">
                        {detail.user.auth_provider?.identity || "Email"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">Last Login Time</span>
                      <span className="font-medium text-slate-700">{formatDate(detail.user.last_login)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-4 text-xs text-slate-400 italic">
                    {detail.anonymous_id ? (
                      <p>
                        Executed anonymously. Anonymous ID:{" "}
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1 py-0.5 rounded">
                          {detail.anonymous_id}
                        </span>
                      </p>
                    ) : (
                      <p>No associated registered user account (guest invocation).</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}
