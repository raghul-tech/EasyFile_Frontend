"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import {
  loginUser as apiLogin,
  signupUser as apiSignup,
  loginWithGoogle as apiGoogleLogin,
  sendOtp as apiSendOtp,
  verifyOtp as apiVerifyOtp,
  type AuthResult,
} from "@/src/services/mockApi";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  googleLogin: () => Promise<boolean>;
  sendOtp: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (name: string, email: string, password: string, otp: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const result: AuthResult = await apiLogin(email, password);
      if (result.success && result.user) {
        setUser(result.user);
        setIsLoading(false);
        return true;
      }
      setError(result.error || "Login failed");
      setIsLoading(false);
      return false;
    } catch {
      setError("Something went wrong. Please try again.");
      setIsLoading(false);
      return false;
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const result: AuthResult = await apiSignup(name, email, password);
      if (result.success && result.user) {
        setUser(result.user);
        setIsLoading(false);
        return true;
      }
      setError(result.error || "Signup failed");
      setIsLoading(false);
      return false;
    } catch {
      setError("Something went wrong. Please try again.");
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
        setUser(result.user);
        setIsLoading(false);
        return true;
      }
      setError(result.error || "Google sign-in failed.");
      setIsLoading(false);
      return false;
    } catch {
      setError("Something went wrong with Google sign-in.");
      setIsLoading(false);
      return false;
    }
  }, []);

  const sendOtp = useCallback(async (email: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiSendOtp(email);
      setIsLoading(false);
      if (result.success) {
        return { success: true };
      }
      setError(result.error || "Failed to send OTP code.");
      return { success: false, error: result.error };
    } catch {
      setIsLoading(false);
      setError("Something went wrong. Could not send OTP code.");
      return { success: false, error: "Network error" };
    }
  }, []);

  const verifyOtp = useCallback(async (name: string, email: string, password: string, otp: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const result: AuthResult = await apiVerifyOtp(name, email, password, otp);
      if (result.success && result.user) {
        setUser(result.user);
        setIsLoading(false);
        return true;
      }
      setError(result.error || "Invalid OTP verification code.");
      setIsLoading(false);
      return false;
    } catch {
      setError("Something went wrong verifying OTP.");
      setIsLoading(false);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        isLoading,
        error,
        login,
        signup,
        googleLogin,
        sendOtp,
        verifyOtp,
        logout,
        clearError,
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

