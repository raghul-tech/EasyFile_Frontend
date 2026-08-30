import type { ReactNode } from "react";
import AdminLayoutWrapper from "@/src/administration/components/AdminLayoutWrapper";

export const metadata = {
  title: "EasyFile — Administration Portal",
  description: "Administrative Access Control and User Management Dashboard",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1 bg-slate-50/50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white">
      <AdminLayoutWrapper>{children}</AdminLayoutWrapper>
    </div>
  );
}
