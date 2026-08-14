"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { googleExchangeUser } from "@/src/services/mockApi";
import { useAuth } from "@/src/context/AuthContext";

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthUser } = useAuth();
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
        setAuthUser(result.user);
        router.replace("/");
      } else {
        router.replace(
          `/login?error=${encodeURIComponent(result.error || "google_exchange_failed")}`
        );
      }
    });
  }, [router, searchParams, setAuthUser]);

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

export default function GoogleCallbackPage() {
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
            fontSize: "1rem",
            color: "#666",
          }}
        >
          Completing Google sign-in…
        </div>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  );
}

