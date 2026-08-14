"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { googleExchangeUser } from "@/src/services/mockApi";

/**
 * Route: /auth/callback
 *
 * The backend redirects here after Google OAuth:
 *   http://localhost:3000/auth/callback?google_id=<id>
 *
 * This page:
 * 1. Reads ?google_id from the query string
 * 2. POSTs it to /access/google/exchange to get a session token
 * 3. Saves user + token to localStorage (AuthContext restores on next render)
 * 4. Redirects to the home page
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const googleId = searchParams.get("google_id");

    if (!googleId) {
      router.replace("/login?error=missing_google_id");
      return;
    }

    googleExchangeUser(googleId).then((result) => {
      if (result.success && result.user) {
        // Persist using the same keys AuthContext reads on mount
        localStorage.setItem("easyfile_user", JSON.stringify(result.user));
        if (result.user.token) {
          localStorage.setItem("easyfile_token", result.user.token);
        }
        router.replace("/");
      } else {
        router.replace(
          `/login?error=${encodeURIComponent(result.error || "google_exchange_failed")}`
        );
      }
    });
  }, [router, searchParams]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: "12px",
        fontFamily: "sans-serif",
        color: "#666",
      }}
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        style={{ animation: "spin 1s linear infinite" }}
      >
        <circle cx="20" cy="20" r="16" stroke="#e5e7eb" strokeWidth="4" />
        <path
          d="M20 4a16 16 0 0 1 16 16"
          stroke="#6366f1"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </svg>
      <span style={{ fontSize: "0.95rem" }}>Completing Google sign-in…</span>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            fontFamily: "sans-serif",
            color: "#666",
          }}
        >
          <span>Loading…</span>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}

