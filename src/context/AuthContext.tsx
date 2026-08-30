"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  loginUser as apiLogin,
  loginWithGoogle as apiGoogleLogin,
  sendOtp as apiSendOtp,
  verifyOtp as apiVerifyOtp,
  fetchBaseInfo as apiFetchBaseInfo,
  logoutUser as apiLogoutUser,
  updateUser as apiUpdateUser,
  deleteUserAccount as apiDeleteUser,
  type AuthResult,
} from "@/src/services/mockApi";
import { getCookie, setCookie, removeCookie, CookieKeys } from "@/src/services/cookie";


// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface User {
  id: string | number;
  uuid?: string;
  name: string;
  email: string;
  username?: string;
  avatar: string;
  token?: string;
  phone_number?: string | null;
  auth_provider?: { id: string; identity: string } | null;
  user_role?: { id: string; identity: string } | string | null;
}

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string, user_role?: string) => Promise<boolean>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  googleLogin: () => Promise<boolean>;
  sendOtp: (
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string,
    otp: string
  ) => Promise<boolean>;
  updateUser: (payload: {
    username: string;
    full_name: string;
    phone_number: string;
    old_password?: string;
    new_password?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
  setAuthUser: (userData: User) => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Instant synchronous hydration from cookies if present
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const storedToken = getCookie(CookieKeys.USER_TOKEN);
      const storedUserStr = getCookie(CookieKeys.USER_SESSION);
      if (storedToken && storedUserStr) {
        return JSON.parse(storedUserStr);
      }
    } catch {
      // Fallback on JSON parse error
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Automatically clear any authentication error when navigating between pages
  useEffect(() => {
    setError(null);
  }, [pathname]);

  // Fast background revalidation of token on initial load
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedToken = getCookie(CookieKeys.USER_TOKEN);
    const storedUserStr = getCookie(CookieKeys.USER_SESSION);

    if (!storedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    // If user wasn't set yet (e.g. initial SSR hydration mismatch), set immediately
    if (!user && storedUserStr) {
      try {
        setUser(JSON.parse(storedUserStr));
      } catch {
        // Stale JSON
      }
    }

    // Background validation: update user profile in background without blocking UI
    apiFetchBaseInfo()
      .then((result) => {
        if (result.success && result.user) {
          setUser(result.user);
          setCookie(CookieKeys.USER_SESSION, JSON.stringify(result.user));
          if (result.user.token) {
            setCookie(CookieKeys.USER_TOKEN, result.user.token);
          }
        } else {
          clearAuthSession();
        }
      })
      .catch(() => {
        // On server connection error, keep local session intact
      });
  }, []);

  const saveAuthSession = (userData: User) => {
    setUser(userData);
    if (typeof window !== "undefined") {
      try {
        setCookie(CookieKeys.USER_SESSION, JSON.stringify(userData));
        if (userData.token) {
          setCookie(CookieKeys.USER_TOKEN, userData.token);
        }
      } catch {
        // Ignore cookie error
      }
    }
  };

  const clearAuthSession = () => {
    setUser(null);
    if (typeof window !== "undefined") {
      try {
        removeCookie(CookieKeys.USER_SESSION);
        removeCookie(CookieKeys.USER_TOKEN);
        removeCookie(CookieKeys.ADMIN_SESSION);
        removeCookie(CookieKeys.ADMIN_TOKEN);
      } catch {
        // Ignore cookie error
      }
    }
  };

  const login = useCallback(
    async (email: string, password: string, user_role?: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      // Wipe any existing session before initiating a new login call
      clearAuthSession();
      try {
        const result: AuthResult = await apiLogin(email, password, user_role);
        if (result.success && result.user) {
          saveAuthSession(result.user);
          setIsLoading(false);
          return true;
        }
        setError(result.error || "Login failed");
        setIsLoading(false);
        return false;
      } catch (err: any) {
        setError(err.message || "Something went wrong. Please try again.");
        setIsLoading(false);
        return false;
      }
    },
    []
  );

  const adminLogin = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      return login(email, password, "admin");
    },
    [login]
  );

  const googleLogin = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const result: AuthResult = await apiGoogleLogin();
      if (result.success && result.user) {
        saveAuthSession(result.user);
        setIsLoading(false);
        return true;
      }
      if (result.error) {
        setError(result.error);
      }
      setIsLoading(false);
      return false;
    } catch (err: any) {
      setError(err.message || "Something went wrong with Google sign-in.");
      setIsLoading(false);
      return false;
    }
  }, []);

  const sendOtp = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      confirmPassword: string
    ): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiSendOtp(fullName, email, password, confirmPassword);
        setIsLoading(false);
        if (result.success) {
          return { success: true };
        }
        setError(result.error || "Failed to send OTP code.");
        return { success: false, error: result.error };
      } catch (err: any) {
        setIsLoading(false);
        const errMsg = err.message || "Could not send OTP code.";
        setError(errMsg);
        return { success: false, error: errMsg };
      }
    },
    []
  );

  const verifyOtp = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      confirmPassword: string,
      otp: string
    ): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      try {
        const result: AuthResult = await apiVerifyOtp(
          fullName,
          email,
          password,
          confirmPassword,
          otp
        );
        if (result.success && result.user) {
          saveAuthSession(result.user);
          setIsLoading(false);
          return true;
        }
        setError(result.error || "Invalid OTP verification code.");
        setIsLoading(false);
        return false;
      } catch (err: any) {
        setError(err.message || "Something went wrong verifying OTP.");
        setIsLoading(false);
        return false;
      }
    },
    []
  );

  const updateUser = useCallback(
    async (payload: {
      username: string;
      full_name: string;
      phone_number: string;
      old_password?: string;
      new_password?: string;
    }): Promise<{ success: boolean; error?: string }> => {
      if (!user || !user.uuid) {
        return { success: false, error: "User is not logged in" };
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await apiUpdateUser(user.uuid, payload);
        if (result.success) {
          const baseInfoResult = await apiFetchBaseInfo();
          setIsLoading(false);
          if (baseInfoResult.success && baseInfoResult.user) {
            const freshUser = { ...baseInfoResult.user };
            if (!freshUser.token && user.token) {
              freshUser.token = user.token;
            }
            saveAuthSession(freshUser);
            return { success: true };
          }
          const errMsg = baseInfoResult.error || "Settings updated, but failed to fetch latest user info.";
          setError(errMsg);
          return { success: false, error: errMsg };
        }
        setIsLoading(false);
        const errMsg = result.error || "Failed to update user details.";
        setError(errMsg);
        return { success: false, error: errMsg };
      } catch (err: any) {
        setIsLoading(false);
        const errMsg = err.message || "Failed to update user details.";
        setError(errMsg);
        return { success: false, error: errMsg };
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    try {
      // 1. First notify backend of logout while Authorization header is still intact
      await apiLogoutUser();
    } catch {
      // Ignore network / server errors on logout so client always clears
    } finally {
      // 2. Clear local state and session cookies after hitting the API
      clearAuthSession();
      setError(null);
    }
  }, []);

  const deleteAccount = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await apiDeleteUser();
      if (result.success) {
        clearAuthSession();
        setError(null);
        return { success: true };
      }
      return { success: false, error: result.error || "Failed to delete account." };
    } catch (err: any) {
      return { success: false, error: err.message || "An unexpected error occurred." };
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const setAuthUser = useCallback((userData: User) => {
    saveAuthSession(userData);
  }, []);

  const isAdmin =
    user !== null &&
    (user.user_role === "admin" ||
      (typeof user.user_role === "object" && user.user_role !== null && (user.user_role as any).id === "admin"));

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        isAdmin,
        isLoading,
        error,
        login,
        adminLogin,
        googleLogin,
        sendOtp,
        verifyOtp,
        updateUser,
        logout,
        deleteAccount,
        clearError,
        setAuthUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
