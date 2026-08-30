// =============================================================================
// EasyFile Administration — Admin API Service
// =============================================================================
// All admin-facing API calls live here. Uses the shared `adminGet` helper for
// GET requests and axios directly for the login POST.

import axios from "axios";
import API from "@/src/services/api";
import { parseApiErrorPayload } from "@/src/services/apiClient";
import { setCookie, removeCookie, CookieKeys } from "@/src/services/cookie";
import { adminGet, fetchPaginatedList } from "./adminRequest";

import type {
  AdminUserListResponse,
  AdminTableMetaResponse,
  AdminUserListQueryParams,
  AdminUserDetailResponse,
} from "../types/admin";
import type {
  ActivityLogListResponse,
  ActivityLogTableMetaResponse,
  ActivityLogDetailResponse,
  ActivityLogQueryParams,
} from "../types/activityLog";

const getBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

// ---------------------------------------------------------------------------
// Admin Session Helpers
// ---------------------------------------------------------------------------

export { getAdminToken } from "./adminRequest";

export function setAdminAuthSession(token: string, user: any) {
  if (typeof window === "undefined") return;
  setCookie(CookieKeys.ADMIN_TOKEN, token);
  setCookie(CookieKeys.ADMIN_SESSION, JSON.stringify(user));
}

export function clearAdminAuthSession() {
  if (typeof window === "undefined") return;
  removeCookie(CookieKeys.ADMIN_TOKEN);
  removeCookie(CookieKeys.ADMIN_SESSION);
}

// ---------------------------------------------------------------------------
// Admin Login (POST — unique, not a generic GET)
// ---------------------------------------------------------------------------

export async function adminLoginApi(email: string, password: string) {
  const baseURL = getBaseUrl();
  clearAdminAuthSession();
  try {
    const response = await axios.post(`${baseURL}${API.admin.login}`, {
      email,
      password,
      user_role: "admin",
    });

    const resData = response.data;
    if (
      resData &&
      (resData.status === "success" || resData.token || resData.data)
    ) {
      const userData = resData.data || resData;
      const token = userData.token || resData.token;

      if (!token) {
        throw new Error("Token not received from server.");
      }

      setAdminAuthSession(token, userData);
      return { success: true, user: userData, token };
    }

    const errorMsg = parseApiErrorPayload(resData, "Admin login failed.");
    throw new Error(errorMsg);
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const backendErr = error.response?.data;
      const msg = parseApiErrorPayload(
        backendErr,
        error.message || "Admin login failed."
      );
      throw new Error(msg);
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Admin User List APIs (refactored to use adminGet)
// ---------------------------------------------------------------------------

export async function fetchAdminUserList(
  params: AdminUserListQueryParams = {},
  endpointOrUrl: string = API.admin.userList
): Promise<AdminUserListResponse> {
  return fetchPaginatedList<AdminUserListResponse>(endpointOrUrl, params);
}

export async function fetchAdminUserListTableMeta(): Promise<AdminTableMetaResponse> {
  return adminGet<AdminTableMetaResponse>(API.admin.userListTableMeta);
}

/**
 * Fetch full detail of a single admin user by their UUID.
 * Endpoint: GET /admin/access/user/detail/{uuid}
 */
export async function fetchAdminUserDetail(
  uuid: string
): Promise<AdminUserDetailResponse> {
  return adminGet<AdminUserDetailResponse>(`${API.admin.userDetail}${uuid}`);
}

// ---------------------------------------------------------------------------
// Activity Log APIs
// ---------------------------------------------------------------------------

/**
 * Fetch paginated file tool activity logs.
 * Endpoint: GET /activity-logs/file-tool-activity/list/
 * Supports all backend filter params (email, user, tool_slug, status, etc.)
 */
export async function fetchActivityLogs(
  params: ActivityLogQueryParams = {},
  endpointOrUrl: string = API.activityLogs.list
): Promise<ActivityLogListResponse> {
  return fetchPaginatedList<ActivityLogListResponse>(endpointOrUrl, params);
}

/**
 * Fetch table metadata for activity logs (columns, filter_data, sort_by).
 * Endpoint: GET /activity-logs/file-tool-activity/list/table-meta
 */
export async function fetchActivityLogsMeta(): Promise<ActivityLogTableMetaResponse> {
  return adminGet<ActivityLogTableMetaResponse>(API.activityLogs.tableMeta);
}

/**
 * Fetch full detail of a single activity log entry.
 * Endpoint: GET /activity-logs/file-tool-activity/detail/{uuid}
 */
export async function fetchActivityLogDetail(
  uuid: string
): Promise<ActivityLogDetailResponse> {
  return adminGet<ActivityLogDetailResponse>(
    `${API.activityLogs.detail}${uuid}`
  );
}
