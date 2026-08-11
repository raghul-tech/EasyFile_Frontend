"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { googleExchangeUser } from "@/src/services/mockApi";

/**
 * /auth/google/callback
 *
 * The backend redirects here after Google OAuth with ?google_id=<id>.
 * We exchange that ID for a session token, persist it (AuthContext restores
 * it automatically on the next render), then redirect to the home page.
 */
export default function GoogleCallbackPage() {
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
        // Write to the same keys AuthContext reads on mount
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
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        fontFamily: "sans-serif",
        fontSize: "1rem",
        color: "#666",
      }}
    >
      Completing Google sign-in…
    </div>
  );
}
