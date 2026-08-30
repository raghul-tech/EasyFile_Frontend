import axios from "axios";
import API from "@/src/services/api";
import { parseApiErrorPayload } from "@/src/services/apiClient";
import type {
  AdminUserListResponse,
  AdminTableMetaResponse,
  AdminUserListQueryParams,
} from "../types/admin";

import { getCookie, setCookie, removeCookie, CookieKeys } from "@/src/services/cookie";

const getBaseUrl = () => process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

/**
 * Get token reserved specifically for Admin Session
 */
export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return getCookie(CookieKeys.ADMIN_TOKEN) || getCookie(CookieKeys.USER_TOKEN);
}

/**
 * Save Admin Auth Session
 */
export function setAdminAuthSession(token: string, user: any) {
  if (typeof window === "undefined") return;
  setCookie(CookieKeys.ADMIN_TOKEN, token);
  setCookie(CookieKeys.ADMIN_SESSION, JSON.stringify(user));
}

/**
 * Clear Admin Auth Session
 */
export function clearAdminAuthSession() {
  if (typeof window === "undefined") return;
  removeCookie(CookieKeys.ADMIN_TOKEN);
  removeCookie(CookieKeys.ADMIN_SESSION);
}

/**
 * Admin Login API call
 * Endpoint: POST /access/login
 * Body: { email, password, user_role: "admin" }
 */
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
    if (resData && (resData.status === "success" || resData.token || resData.data)) {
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
      const msg = parseApiErrorPayload(backendErr, error.message || "Admin login failed.");
      throw new Error(msg);
    }
    throw error;
  }
}

/**
 * Fetch Paginated Admin User List
 * Endpoint: GET /admin/access/user/list/
 */
export async function fetchAdminUserList(
  params: AdminUserListQueryParams = {}
): Promise<AdminUserListResponse> {
  const baseURL = getBaseUrl();
  const token = getAdminToken();

  if (!token) {
    throw new Error("Unauthorized: Admin token not found.");
  }

  // Filter out empty params
  const cleanParams: Record<string, any> = {};
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      cleanParams[key] = val;
    }
  });

  try {
    const response = await axios.get<AdminUserListResponse>(
      `${baseURL}${API.admin.userList}`,
      {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        params: cleanParams,
      }
    );

    if (response.data && response.data.status === "success") {
      return response.data;
    }

    const errorMsg = parseApiErrorPayload(response.data, "Failed to fetch user list.");
    throw new Error(errorMsg);
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const backendErr = error.response?.data;
      const msg = parseApiErrorPayload(backendErr, error.message || "Failed to fetch user list.");
      throw new Error(msg);
    }
    throw error;
  }
}

/**
 * Fetch User Table Metadata (columns, filter_data, sort_by)
 * Endpoint: GET /admin/access/user/list/table-meta
 */
export async function fetchAdminUserListTableMeta(): Promise<AdminTableMetaResponse> {
  const baseURL = getBaseUrl();
  const token = getAdminToken();

  if (!token) {
    throw new Error("Unauthorized: Admin token not found.");
  }

  try {
    const response = await axios.get<AdminTableMetaResponse>(
      `${baseURL}${API.admin.userListTableMeta}`,
      {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data && response.data.status === "success") {
      return response.data;
    }

    const errorMsg = parseApiErrorPayload(response.data, "Failed to fetch table metadata.");
    throw new Error(errorMsg);
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const backendErr = error.response?.data;
      const msg = parseApiErrorPayload(backendErr, error.message || "Failed to fetch table metadata.");
      throw new Error(msg);
    }
    throw error;
  }
}
