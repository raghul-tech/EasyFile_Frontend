"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import {
  loginUser as apiLogin,
  signupUser as apiSignup,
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
