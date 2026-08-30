"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminLoginForm from "@/src/administration/components/AdminLoginForm";
import { useAuth } from "@/src/context/AuthContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoggedIn, isAdmin, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isLoggedIn) {
      if (isAdmin) {
        router.replace("/administration/users");
      } else {
        router.replace("/");
      }
    }
  }, [isLoggedIn, isAdmin, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        <div className="flex items-center gap-3 text-sm">
          <svg className="h-5 w-5 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Checking authorization…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col py-8 sm:py-12">
      <AdminLoginForm />
    </div>
  );
}
