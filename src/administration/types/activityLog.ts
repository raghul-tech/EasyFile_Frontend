// =============================================================================
// EasyFile Administration — Activity Log Type Definitions
// =============================================================================

import type { UserRoleItem, AuthProviderItem } from "./admin";

/**
 * A single activity log item from the list API response
 */
export interface ActivityLogItem {
  id: number;
  uuid: string;
  email: string | null;
  anonymous_id: string | null;
  ip_address: string | null;
  location: string | null;
  tool_slug: string;
  status: string;
  created: string;
}

/**
 * User object embedded inside the activity log detail response
 */
export interface ActivityLogUser {
  id: number;
  uuid: string;
  email: string;
  full_name: string | null;
  username: string;
  user_role: UserRoleItem | string;
  auth_provider: AuthProviderItem | null;
  phone_number: string | null;
  email_verified: boolean;
  email_verified_at: string | null;
  last_login: string | null;
  is_active: boolean;
  is_deleted: boolean;
  created: string;
}

/**
 * Geolocation / ISP metadata returned by the IP-lookup service
 */
export interface LocationMetadata {
  query: string | null;
  status: string | null;
  country: string | null;
  countryCode: string | null;
  region: string | null;
  regionName: string | null;
  city: string | null;
  zip: string | null;
  lat: number | null;
  lon: number | null;
  timezone: string | null;
  isp: string | null;
  org: string | null;
  as: string | null;
}

/**
 * Full detail of a single activity log entry (from the detail API)
 */
export interface ActivityLogDetail extends ActivityLogItem {
  user: ActivityLogUser | null;
  file_name: string | null;
  file_size: number | null;
  file_format: string | null;
  error_message: string | null;
  status_code: number | null;
  location_metadata: LocationMetadata | null;
}

/**
 * Paginated list response for activity logs
 */
export interface ActivityLogListResponse {
  data: {
    count: number;
    next: string | null;
    previous: string | null;
    results: ActivityLogItem[];
  };
  status: string;
  action_code: string;
}

/**
 * Table metadata response for the activity log table
 */
export interface ActivityLogTableMeta {
  columns: Record<string, string>;
  filter_data: {
    status?: { id: string; identity: string }[];
    tool_slug?: { id: string; identity: string }[];
    file_format?: { id: string; identity: string }[];
    email?: { id: string; identity: string }[];
    ip_address?: { id: string; identity: string }[];
    location?: { id: string; identity: string }[];
    anonymous_id?: { id: string; identity: string }[];
    [key: string]: any;
  };
  sort_by: Record<string, string>;
  stats: {
    total: number;
    success: number;
    failed: number;
  };
}

export interface ActivityLogTableMetaResponse {
  data: ActivityLogTableMeta;
  status: string;
  action_code: string;
}

export interface ActivityLogDetailResponse {
  data: ActivityLogDetail;
  status: string;
  action_code: string;
}

/**
 * Query parameters for the activity log list endpoint
 */
export interface ActivityLogQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  email?: string;
  user?: string;
  anonymous_id?: string;
  ip_address?: string;
  location?: string;
  tool_slug?: string;
  status?: string;
  status_code?: string;
  file_name?: string;
  file_size?: string;
  file_format?: string;
  sort_by?: string;
  ordering?: string;
  [key: string]: any;
}
