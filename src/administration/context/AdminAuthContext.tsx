"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  adminLoginApi,
  getAdminToken,
  clearAdminAuthSession,
} from "../services/adminApi";
import { apiClient } from "@/src/services/apiClient";
import type { AdminUserItem } from "../types/admin";
import { getCookie, CookieKeys } from "@/src/services/cookie";

interface AdminAuthContextValue {
  adminUser: AdminUserItem | null;
  adminToken: string | null;
  isAdminLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [adminToken, setAdminToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return getCookie(CookieKeys.ADMIN_TOKEN) || getCookie(CookieKeys.USER_TOKEN) || null;
  });

  const [adminUser, setAdminUser] = useState<AdminUserItem | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const userStr = getCookie(CookieKeys.ADMIN_SESSION) || getCookie(CookieKeys.USER_SESSION);
      if (userStr) return JSON.parse(userStr);
    } catch {
      // Fallback
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Clear errors on route changes
  useEffect(() => {
    setError(null);
  }, [pathname]);

  // Sync stored admin session on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = getCookie(CookieKeys.ADMIN_TOKEN) || getCookie(CookieKeys.USER_TOKEN);
    const userStr = getCookie(CookieKeys.ADMIN_SESSION) || getCookie(CookieKeys.USER_SESSION);

    if (token) {
      setAdminToken(token);
      if (userStr) {
        try {
          setAdminUser(JSON.parse(userStr));
        } catch {
          // Fallback if bad JSON
        }
      }
    } else {
      setAdminToken(null);
      setAdminUser(null);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminLoginApi(email, password);
      if (res.success) {
        setAdminToken(res.token);
        setAdminUser(res.user);
        setIsLoading(false);
        return true;
      }
      setError("Admin authentication failed.");
      setIsLoading(false);
      return false;
    } catch (err: any) {
      setError(err.message || "Invalid admin credentials or role unauthorized.");
      setIsLoading(false);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // 1. First hit backend logout API while admin session token is still active
      await apiClient.logout();
    } catch {
      // Ignore network errors so client session is always cleaned up
    } finally {
      // 2. Clear admin session after API call
      clearAdminAuthSession();
      setAdminUser(null);
      setAdminToken(null);
      setError(null);
      router.replace("/administration/login");
    }
  }, [router]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        adminToken,
        isAdminLoggedIn: !!adminToken,
        isLoading,
        error,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
