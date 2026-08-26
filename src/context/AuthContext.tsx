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
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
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
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Automatically clear any authentication error when navigating between pages
  useEffect(() => {
    setError(null);
  }, [pathname]);

  // Read stored user session and validate token inside useEffect (post-hydration)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedToken = localStorage.getItem("easyfile_token");
    const storedUserStr = localStorage.getItem("easyfile_user");

    // Populate local session state first to make UI interactive instantly
    if (storedToken && storedUserStr) {
      try {
        setUser(JSON.parse(storedUserStr));
      } catch {
        // Stale JSON fallback
      }
    }

    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    apiFetchBaseInfo()
      .then((result) => {
        if (result.success && result.user) {
          setUser(result.user);
          localStorage.setItem("easyfile_user", JSON.stringify(result.user));
          if (result.user.token) {
            localStorage.setItem("easyfile_token", result.user.token);
          }
        } else {
          clearAuthSession();
        }
      })
      .catch(() => {
        // On server connection error, keep local session intact
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const saveAuthSession = (userData: User) => {
    setUser(userData);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("easyfile_user", JSON.stringify(userData));
        if (userData.token) {
          localStorage.setItem("easyfile_token", userData.token);
        }
      } catch {
        // Ignore localStorage error
      }
    }
  };

  const clearAuthSession = () => {
    setUser(null);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("easyfile_user");
        localStorage.removeItem("easyfile_token");
      } catch {
        // Ignore localStorage error
      }
    }
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const result: AuthResult = await apiLogin(email, password);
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
  }, []);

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
      await apiLogoutUser();
    } catch {
      // Proceed to clear session locally even if server returns error
    } finally {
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

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        isLoading,
        error,
        login,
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
