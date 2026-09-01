"use client";

// =============================================================================
// EasyFile Administration — Activity Log Detail Modal
// =============================================================================
// Premium slide-over or modal card displaying detailed log properties,
// file metadata, error tracebacks, and associated user account profiles.
// Clicking "View User Detail" expands an inline user detail panel fetched
// from GET /admin/access/user/detail/{uuid} — no page redirect needed.

import React, { useEffect, useState } from "react";
import { fetchActivityLogDetail, fetchAdminUserDetail } from "../services/adminApi";
import type { ActivityLogDetail, LocationMetadata } from "../types/activityLog";
import type { AdminUserItem } from "../types/admin";

interface ActivityLogDetailModalProps {
  logUuid: string | null;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Inline User Detail Panel
// ---------------------------------------------------------------------------

function UserDetailPanel({ uuid }: { uuid: string }) {
  const [user, setUser] = useState<AdminUserItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    fetchAdminUserDetail(uuid)
      .then((res) => {
        if (res?.data) setUser(res.data);
        else setError("No user data returned.");
      })
      .catch((err) => setError(err.message || "Failed to load user details."))
      .finally(() => setIsLoading(false));
  }, [uuid]);

  const formatDate = (d: string | null | undefined) => {
    if (!d) return "—";
    try {
      return new Intl.DateTimeFormat("en-US", {
        month: "short", day: "numeric", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      }).format(new Date(d));
    } catch { return d; }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-6 text-slate-500 text-xs">
        <svg className="h-4 w-4 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading user profile…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
        {error}
      </div>
    );
  }

  if (!user) return null;

  const roleName =
    typeof user.user_role === "object" ? user.user_role?.identity : user.user_role;
  const providerName = user.auth_provider?.identity || "Email";

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 text-xs space-y-4">
      {/* Profile Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm ring-2 ring-indigo-200/60">
          {(user.full_name || user.username || "?")[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-slate-900 truncate">{user.full_name || user.username}</p>
          <p className="text-slate-500 truncate">{user.email}</p>
        </div>
        <div className="ml-auto flex flex-col items-end gap-1">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              user.is_deleted
                ? "bg-red-100 text-red-700 ring-1 ring-red-200/60"
                : user.is_active
                ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/60"
                : "bg-amber-100 text-amber-700 ring-1 ring-amber-200/60"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                user.is_deleted ? "bg-red-500" : user.is_active ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {user.is_deleted ? "Deleted" : user.is_active ? "Active" : "Inactive"}
          </span>
          <span className="inline-flex items-center rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700 ring-1 ring-purple-200/60 capitalize">
            {roleName}
          </span>
        </div>
      </div>

      {/* Detail Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <span className="text-slate-400 block mb-0.5">Username</span>
          <span className="font-semibold text-slate-800">@{user.username}</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Auth Provider</span>
          <span className="font-semibold text-slate-800 uppercase">{providerName}</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Phone Number</span>
          <span className="font-medium text-slate-700">{user.phone_number || "—"}</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Email Verified</span>
          <span className={`font-semibold ${user.email_verified ? "text-emerald-700" : "text-amber-700"}`}>
            {user.email_verified ? "Verified" : "Unverified"}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Last Login</span>
          <span className="font-medium text-slate-700">{formatDate(user.last_login)}</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-0.5">Joined</span>
          <span className="font-medium text-slate-700">{formatDate(user.created)}</span>
        </div>
        <div className="col-span-2">
          <span className="text-slate-400 block mb-0.5">User UUID</span>
          <span className="font-mono text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded break-all">
            {user.uuid}
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Location Metadata Panel
// ---------------------------------------------------------------------------

function LocationMetadataSection({ meta }: { meta: LocationMetadata }) {
  const hasCoords =
    meta.lat !== null && meta.lat !== undefined &&
    meta.lon !== null && meta.lon !== undefined;

  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${meta.lat},${meta.lon}`
    : null;

  const MetaCell = ({
    label,
    value,
    mono = false,
    wide = false,
  }: {
    label: string;
    value: string | number | null | undefined;
    mono?: boolean;
    wide?: boolean;
  }) => (
    <div className={wide ? "col-span-2" : ""}>
      <span className="text-slate-400 block mb-0.5">{label}</span>
      {value !== null && value !== undefined && String(value).trim() !== "" ? (
        <span
          className={`font-medium text-slate-700 ${
            mono ? "font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded" : ""
          }`}
        >
          {String(value)}
        </span>
      ) : (
        <span className="text-slate-300 italic">—</span>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Network &amp; Location Intelligence
        </h4>
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 hover:bg-sky-100 transition-colors"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            View on Maps
          </a>
        )}
      </div>

      <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-4 text-xs space-y-4">
        {/* Row 1: ISP / Network */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-2">
            Network
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <MetaCell label="ISP" value={meta.isp} />
            <MetaCell label="Organisation" value={meta.org} />
            <MetaCell label="AS Number / Name" value={meta.as} wide />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100" />

        {/* Row 2: Geographic */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-2">
            Geographic
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <MetaCell label="Country" value={meta.country} />
            <MetaCell
              label="Country Code"
              value={
                meta.countryCode
                  ? `${meta.countryCode}`
                  : null
              }
            />
            <MetaCell label="Region" value={meta.regionName} />
            <MetaCell label="Region Code" value={meta.region} />
            <MetaCell label="City" value={meta.city} />
            <MetaCell label="Postal / ZIP" value={meta.zip} />
            <MetaCell label="Timezone" value={meta.timezone} />
            <MetaCell label="Lookup IP" value={meta.query} mono />
          </div>
        </div>

        {/* Row 3: Coordinates */}
        {hasCoords && (
          <>
            <div className="border-t border-slate-100" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-2">
                Coordinates
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <MetaCell label="Latitude" value={meta.lat} mono />
                <MetaCell label="Longitude" value={meta.lon} mono />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Modal
// ---------------------------------------------------------------------------

export default function ActivityLogDetailModal({
  logUuid,
  onClose,
}: ActivityLogDetailModalProps) {
  const [detail, setDetail] = useState<ActivityLogDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Controls whether the inline user detail panel is expanded
  const [showUserDetail, setShowUserDetail] = useState<boolean>(false);

  useEffect(() => {
    if (!logUuid) {
      setDetail(null);
      setShowUserDetail(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setShowUserDetail(false);
    fetchActivityLogDetail(logUuid)
      .then((res) => {
        if (res?.data) setDetail(res.data);
        else setError("No data received for this log entry.");
      })
      .catch((err) => setError(err.message || "Failed to fetch log details."))
      .finally(() => setIsLoading(false));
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
        month: "short", day: "numeric", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
      }).format(date);
    } catch { return dateStr; }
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

              {/* Grid 3: Network & Location Intelligence */}
              {detail.location_metadata && (
                <LocationMetadataSection meta={detail.location_metadata} />
              )}

              {/* Grid 3: Associated User Account — Inline Toggle */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Associated Identity</h4>
                  {detail.user && (
                    <button
                      onClick={() => setShowUserDetail((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        showUserDetail
                          ? "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                          : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 hover:bg-indigo-100"
                      }`}
                      id="toggle-user-detail-btn"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {showUserDetail ? "Hide User Detail" : "View User Detail"}
                    </button>
                  )}
                </div>

                {/* Quick identity summary row (always visible when user exists) */}
                {detail.user ? (
                  <div className="space-y-3">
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

                    {/* Expandable full user detail panel */}
                    {showUserDetail && detail.user.uuid && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-px flex-1 bg-indigo-100" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Full Profile</span>
                          <div className="h-px flex-1 bg-indigo-100" />
                        </div>
                        <UserDetailPanel uuid={detail.user.uuid} />
                      </div>
                    )}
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


