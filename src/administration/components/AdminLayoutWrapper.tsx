"use client";

// =============================================================================
// EasyFile Administration — Layout Wrapper
// =============================================================================
// Single auth gate for all protected admin routes.
// The full UI (sidebar + children) only renders once isLoggedIn && isAdmin.
// While auth is resolving a spinner is shown — no admin UI flashes ever.

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export default function AdminLayoutWrapper({ children }: AdminLayoutWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoggedIn, isAdmin, isLoading: authLoading } = useAuth();

  // Prevent hydration mismatch: auth state is unknown on the server.
  // Defer all conditional rendering until after the first client paint.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const isLoginPage = pathname === "/administration/login";

  // Redirect unauthenticated/non-admin visitors away from protected pages
  useEffect(() => {
    if (!isLoginPage && !authLoading && (!isLoggedIn || !isAdmin)) {
      router.replace("/administration/login");
    }
  }, [isLoginPage, authLoading, isLoggedIn, isAdmin, router]);

  // Login page: render with no layout wrapper
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Before mount, render nothing — server and client agree on an empty shell.
  if (!mounted) return null;

  // ─── Auth gate: spinner until session is confirmed ──────────────────────────
  if (authLoading || !isLoggedIn || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-indigo-600" />
          </div>
          <p className="text-sm font-medium text-slate-500">Verifying admin session…</p>
        </div>
      </div>
    );
  }


  // ─── Protected layout ───────────────────────────────────────────────────────
  const isUsersActive =
    pathname === "/administration/users" || pathname.startsWith("/administration/users/");
  const isLogsActive = pathname === "/administration/logs";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50">
      <div className="mx-auto flex w-full max-w-7xl flex-1 items-stretch gap-6 px-4 py-6 sm:px-6 lg:px-8">

        {/* Left Navigation Sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <nav className="sticky top-20 flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-sm">
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Navigation
            </p>

            {/* Users */}
            <Link
              href="/administration/users"
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                isUsersActive
                  ? "bg-indigo-50 text-indigo-700 shadow-xs ring-1 ring-indigo-200/60"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <svg
                className={`h-4.5 w-4.5 ${isUsersActive ? "text-indigo-600" : "text-slate-400"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <span>User Accounts</span>
            </Link>

            {/* Logs */}
            <Link
              href="/administration/logs"
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                isLogsActive
                  ? "bg-indigo-50 text-indigo-700 shadow-xs ring-1 ring-indigo-200/60"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <svg
                className={`h-4.5 w-4.5 ${isLogsActive ? "text-indigo-600" : "text-slate-400"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>Activity Logs</span>
            </Link>
          </nav>
        </aside>

        {/* Right Dashboard Area */}
        <main className="flex-1 min-w-0">
          {/* Mobile Top Tabs */}
          <div className="md:hidden flex gap-2 mb-4 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-xs">
            <Link
              href="/administration/users"
              className={`flex-1 flex justify-center items-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors ${
                isUsersActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>Users</span>
            </Link>
            <Link
              href="/administration/logs"
              className={`flex-1 flex justify-center items-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors ${
                isLogsActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>Activity Logs</span>
            </Link>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
