// =============================================================================
// EasyFile Administration — Reusable Admin API Request Helper
// =============================================================================
// Single-responsibility helper that handles token retrieval, header injection,
// parameter cleaning, and standardised error parsing for all admin GET requests.

import axios from "axios";
import { parseApiErrorPayload } from "@/src/services/apiClient";
import { getCookie, CookieKeys } from "@/src/services/cookie";

const getBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

/**
 * Retrieve the active admin/user token from session cookies.
 * Falls back to the regular user token if admin-specific token is absent.
 */
export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return getCookie(CookieKeys.ADMIN_TOKEN) || getCookie(CookieKeys.USER_TOKEN);
}

/**
 * Strip empty / null / undefined values from a params object so they are
 * never sent as query params (avoids `?status=&email=` clutter).
 */
function cleanParams(params: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = {};
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      clean[key] = val;
    }
  });
  return clean;
}

/**
 * Generic authenticated GET request for admin endpoints.
 *
 * @param path  — absolute API path (e.g. `/admin/access/user/list/`)
 * @param params — optional query parameters (empty values are stripped)
 * @returns       parsed `response.data` typed as `T`
 * @throws        Error with a human-readable message on failure
 */
export async function adminGet<T>(
  path: string,
  params: Record<string, any> = {}
): Promise<T> {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Unauthorized: Admin session token not found.");
  }

  const baseURL = getBaseUrl();

  try {
    const response = await axios.get<T>(`${baseURL}${path}`, {
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
      },
      params: cleanParams(params),
    });

    // The backend wraps all payloads in { data, status, action_code }.
    // A successful call always has status === "success".
    const body = response.data as any;
    if (body && body.status === "success") {
      return response.data;
    }

    const errorMsg = parseApiErrorPayload(body, "Request failed.");
    const customErr: any = new Error(errorMsg);
    customErr.response = response;
    customErr.status = response.status;
    throw customErr;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const backendErr = error.response?.data;
      const msg = parseApiErrorPayload(
        backendErr,
        error.message || "Request failed."
      );
      const customErr: any = new Error(msg);
      customErr.response = error.response;
      customErr.status = error.response?.status;
      throw customErr;
    }
    throw error;
  }
}

/**
 * Reusable helper that fetches a list from either a path or a full paginated URL
 * (e.g., from response.data.next / response.data.previous) by parsing its query parameters.
 */
export async function fetchPaginatedList<T>(
  endpointOrUrl: string,
  params: Record<string, any> = {}
): Promise<T> {
  if (endpointOrUrl.startsWith("http://") || endpointOrUrl.startsWith("https://")) {
    const urlObj = new URL(endpointOrUrl);
    const path = urlObj.pathname;
    const urlParams: Record<string, string> = {};
    urlObj.searchParams.forEach((val, key) => {
      urlParams[key] = val;
    });
    // Merge params (explicit argument parameters take precedence)
    return adminGet<T>(path, { ...urlParams, ...params });
  }
  return adminGet<T>(endpointOrUrl, params);
}

