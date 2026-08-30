import type { ReactNode } from "react";

export const metadata = {
  title: "EasyFile — Administration Portal",
  description: "Administrative Access Control and User Management Dashboard",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1 bg-slate-50/50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white">
      {children}
    </div>
  );
}
