"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import UserTableFilters from "@/src/administration/components/UserTableFilters";
import UserTable from "@/src/administration/components/UserTable";
import { useAuth } from "@/src/context/AuthContext";
import {
  fetchAdminUserList,
  fetchAdminUserListTableMeta,
} from "@/src/administration/services/adminApi";
import type {
  AdminUserItem,
  AdminTableMeta,
  AdminUserListQueryParams,
} from "@/src/administration/types/admin";

export default function AdminUsersDashboardPage() {
  const router = useRouter();
  const { isLoggedIn, isAdmin, isLoading: authLoading, logout } = useAuth();

  const [meta, setMeta] = useState<AdminTableMeta | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [count, setCount] = useState<number>(0);

  const [filters, setFilters] = useState<AdminUserListQueryParams>({
    page: 1,
    page_size: 10,
    search: "",
    user_role: "",
    auth_provider: "",
    is_deleted: "",
    sort_by: "",
  });

  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Protection Guard: Redirect if not logged in or not Admin
  useEffect(() => {
    if (!authLoading && (!isLoggedIn || !isAdmin)) {
      router.replace("/administration/login");
    }
  }, [authLoading, isLoggedIn, isAdmin, router]);

  // Fetch Table Meta once on load
  useEffect(() => {
    if (!isLoggedIn || !isAdmin) return;

    fetchAdminUserListTableMeta()
      .then((res) => {
        if (res && res.data) {
          setMeta(res.data);
        }
      })
      .catch(() => {
        // Handled strictly by table/filters
      });
  }, [isLoggedIn, isAdmin]);

  // Fetch Users List on filter/pagination changes
  const loadUsers = useCallback(async () => {
    if (!isLoggedIn || !isAdmin) return;

    setIsDataLoading(true);
    setApiError(null);

    try {
      const res = await fetchAdminUserList(filters);
      if (res && res.data) {
        setUsers(res.data.results || []);
        setCount(res.data.count || 0);
      }
    } catch (err: any) {
      const status = err.status || err.response?.status;
      const msg = err.message || "Failed to load user list.";
      // If 404 / invalid page number error, consider it end of page list (empty results)
      if (status === 404 || msg.toLowerCase().includes("invalid page") || msg.toLowerCase().includes("not found")) {
        setUsers([]);
      } else {
        setApiError(msg);
        if (msg.toLowerCase().includes("unauthorized") || msg.toLowerCase().includes("token")) {
          logout();
        }
      }
    } finally {
      setIsDataLoading(false);
    }
  }, [isLoggedIn, isAdmin, filters, logout]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFilterChange = (newFilters: AdminUserListQueryParams) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      page_size: 10,
      search: "",
      user_role: "",
      auth_provider: "",
      is_deleted: "",
      sort_by: "",
    });
  };

  // Compute Summary Metrics
  const adminCount = users.filter((u) => {
    const roleId = typeof u.user_role === "object" ? u.user_role?.id : u.user_role;
    return roleId === "admin";
  }).length;

  const regularCount = users.filter((u) => {
    const roleId = typeof u.user_role === "object" ? u.user_role?.id : u.user_role;
    return roleId === "user";
  }).length;

  const googleCount = users.filter((u) => u.auth_provider?.id === "google").length;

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
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              <span>Administration</span>
              <span>/</span>
              <span className="text-purple-600 font-bold">User Management</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              User Access & Accounts
            </h1>
          </div>

          <button
            onClick={() => loadUsers()}
            disabled={isDataLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50"
            id="admin-refresh-list-btn"
          >
            <svg className={`h-4 w-4 ${isDataLoading ? "animate-spin text-indigo-600" : "text-slate-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Data
          </button>
        </div>

        {/* API Error Alert */}
        {apiError && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700 shadow-xs">
            <svg className="h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1">{apiError}</span>
            <button onClick={() => loadUsers()} className="font-semibold underline text-red-700 hover:text-red-900">
              Retry
            </button>
          </div>
        )}

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Count Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Users</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/60">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">{count}</span>
              <span className="text-xs text-slate-500">registered users</span>
            </div>
          </div>

          {/* Admin Count Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Admins</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-200/60">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-purple-700">{adminCount}</span>
              <span className="text-xs text-slate-500">admin role</span>
            </div>
          </div>

          {/* Standard Users Count Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Standard Users</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/60">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-sky-700">{regularCount}</span>
              <span className="text-xs text-slate-500">user role</span>
            </div>
          </div>

          {/* Google Auth Count Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Google Auth</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-emerald-700">{googleCount}</span>
              <span className="text-xs text-slate-500">OAuth logins</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <UserTableFilters
          meta={meta}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          isLoading={isDataLoading}
        />

        {/* Main Users Table */}
        <UserTable
          users={users}
          meta={meta}
          count={count}
          currentPage={filters.page || 1}
          pageSize={filters.page_size || 10}
          isLoading={isDataLoading}
          onPageChange={(newPage) => handleFilterChange({ ...filters, page: newPage })}
          onPageSizeChange={(newSize) => handleFilterChange({ ...filters, page_size: newSize, page: 1 })}
        />
      </main>
    </div>
  );
}
