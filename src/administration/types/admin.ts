// =============================================================================
// EasyFile Administration — Type Definitions
// =============================================================================

export interface UserRoleItem {
  id: string;
  identity: string;
}

export interface AuthProviderItem {
  id: string;
  identity: string;
}

export interface AdminUserItem {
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
  created?: string | null;
  deleted_at?: string | null;
}

export interface AdminUserListResponse {
  data: {
    count: number;
    next: string | null;
    previous: string | null;
    results: AdminUserItem[];
  };
  status: string;
  action_code: string;
}

export interface AdminTableMeta {
  columns: Record<string, string>;
  filter_data: {
    user_role?: UserRoleItem[];
    auth_provider?: AuthProviderItem[];
    [key: string]: any;
  };
  sort_by: Record<string, string>;
  stats: {
    total: number;
    admin: number;
    user: number;
    google: number;
    email: number;
  }
}

export interface AdminTableMetaResponse {
  data: AdminTableMeta;
  status: string;
  action_code: string;
}

export interface AdminUserListQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  user_role?: string;
  auth_provider?: string;
  is_deleted?: string;
  sort_by?: string;
  ordering?: string;
  [key: string]: any;
}

export interface AdminUserDetailResponse {
  data: AdminUserItem;
  status: string;
  action_code: string;
}
