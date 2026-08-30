"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";
import {
  fetchActivityLogs,
  fetchActivityLogsMeta,
} from "@/src/administration/services/adminApi";
import type {
  ActivityLogItem,
  ActivityLogTableMeta,
  ActivityLogQueryParams,
} from "@/src/administration/types/activityLog";
import ActivityLogFilters from "@/src/administration/components/ActivityLogFilters";
import ActivityLogTable from "@/src/administration/components/ActivityLogTable";
import ActivityLogDetailModal from "@/src/administration/components/ActivityLogDetailModal";

export default function UserActivityLogsPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoggedIn, isAdmin, isLoading: authLoading, logout } = useAuth();

  const userUuid = typeof params?.uuid === "string" ? params.uuid : "";

  const [meta, setMeta] = useState<ActivityLogTableMeta | null>(null);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [count, setCount] = useState<number>(0);

  const [filters, setFilters] = useState<ActivityLogQueryParams>({
    page: 1,
    page_size: 10,
    search: "",
    status: "",
    tool_slug: "",
    file_format: "",
    email: "",
    ip_address: "",
    anonymous_id: "",
    location: "",
    sort_by: "-created",
    user: userUuid, // pre-filtered to this user UUID
  });

  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedLogUuid, setSelectedLogUuid] = useState<string | null>(null);

  // Protection Guard
  useEffect(() => {
    if (!authLoading && (!isLoggedIn || !isAdmin)) {
      router.replace("/administration/login");
    }
  }, [authLoading, isLoggedIn, isAdmin, router]);

  // Fetch Table Meta once on load
  useEffect(() => {
    if (!isLoggedIn || !isAdmin) return;

    fetchActivityLogsMeta()
      .then((res) => {
        if (res && res.data) {
          setMeta(res.data);
        }
      })
      .catch(() => {
        // Handled silently
      });
  }, [isLoggedIn, isAdmin]);

  // Fetch logs
  const loadLogs = useCallback(
    async (targetUrl?: string) => {
      if (!isLoggedIn || !isAdmin || !userUuid) return;

      setIsDataLoading(true);
      setApiError(null);

      try {
        const res = await fetchActivityLogs({ ...filters, user: userUuid }, targetUrl);
        if (res && res.data) {
          setLogs(res.data.results || []);
          setCount(res.data.count || 0);
        }
      } catch (err: any) {
        const status = err.status || err.response?.status;
        const msg = err.message || "Failed to load activity logs for this user.";
        // If 404 / invalid page number error, consider it end of page list (empty results)
        if (status === 404 || msg.toLowerCase().includes("invalid page") || msg.toLowerCase().includes("not found")) {
          setLogs([]);
        } else {
          setApiError(msg);
          if (msg.toLowerCase().includes("unauthorized") || msg.toLowerCase().includes("token")) {
            logout();
          }
        }
      } finally {
        setIsDataLoading(false);
      }
    },
    [isLoggedIn, isAdmin, filters, userUuid, logout]
  );

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleFilterChange = (newFilters: ActivityLogQueryParams) => {
    setFilters({
      ...newFilters,
      user: userUuid, // enforce user uuid stays
    });
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      page_size: 10,
      search: "",
      status: "",
      tool_slug: "",
      file_format: "",
      email: "",
      ip_address: "",
      anonymous_id: "",
      location: "",
      sort_by: "-created",
      user: userUuid,
    });
  };

  // Get user identifier info from returned log items (since we don't have separate user detail API)
  const userEmail = logs.length > 0 ? logs.find((l) => l.email)?.email : null;

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        <div className="flex items-center gap-3 text-sm">
          <svg className="h-5 w-5 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Authenticating Admin Session…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 pb-16">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              <span>Administration</span>
              <span>/</span>
              <span>User Accounts</span>
              <span>/</span>
              <span className="text-amber-600 font-bold">Activity Logs</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Logs for {userEmail || "User"}
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">{userUuid}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/administration/users"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300"
            >
              &larr; Back to Users
            </Link>

            <button
              onClick={() => loadLogs()}
              disabled={isDataLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50"
              id="admin-refresh-user-logs-btn"
            >
              <svg
                className={`h-4 w-4 ${isDataLoading ? "animate-spin text-indigo-600" : "text-slate-500"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {/* API Error Alert */}
        {apiError && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700 shadow-xs">
            <svg className="h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1">{apiError}</span>
            <button onClick={() => loadLogs()} className="font-semibold underline text-red-700 hover:text-red-900">
              Retry
            </button>
          </div>
        )}

        {/* Filter Toolbar (hiding User email/id filter because it's specific to this user) */}
        <ActivityLogFilters
          meta={meta}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          isLoading={isDataLoading}
          hideUserFilters={true}
        />

        {/* Activity Logs Table */}
        <ActivityLogTable
          logs={logs}
          meta={meta}
          count={count}
          currentPage={filters.page || 1}
          pageSize={filters.page_size || 10}
          isLoading={isDataLoading}
          onPageChange={(newPage) => handleFilterChange({ ...filters, page: newPage })}
          onPageSizeChange={(newSize) => handleFilterChange({ ...filters, page_size: newSize, page: 1 })}
          onViewDetail={(uuid) => setSelectedLogUuid(uuid)}
        />
      </div>

      {/* Log Detail Modal */}
      <ActivityLogDetailModal
        logUuid={selectedLogUuid}
        onClose={() => setSelectedLogUuid(null)}
      />
    </div>
  );
}
