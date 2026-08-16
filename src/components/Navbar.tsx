"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/src/context/AuthContext";
import { tools } from "@/src/config/toolsConfig";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isLoggedIn, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-90 flex-shrink-0 mr-4 group"
          id="nav-logo"
        >
          <div className="relative h-11 sm:h-12 w-36 sm:w-44 flex items-center">
            <Image
              src="/easyfile-brand.png"
              alt="EasyFile"
              width={180}
              height={60}
              className="h-full w-auto max-h-12 object-contain transition-transform duration-200 group-hover:scale-105"
              priority
            />
          </div>
        </Link>

        {/* Desktop Tool Menubar (Inline links instead of dropdown) */}
        <nav aria-label="Tools menubar" className="hidden lg:flex items-center gap-1 py-2">
          {tools.filter((t) => t.showInNav).map((tool) => {
            const href = `/${tool.slug}`;
            const isActive = pathname === href;
            return (
              <Link
                key={tool.slug}
                href={href}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-xs ring-1 ring-indigo-200/60"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
                id={`nav-tool-${tool.slug}`}
              >
                {tool.svgIconPath ? (
                  <span className={`flex h-5 w-5 items-center justify-center rounded bg-gradient-to-br ${tool.gradient}`}>
                    <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.svgIconPath} />
                    </svg>
                  </span>
                ) : (
                  <span className="text-sm">{tool.icon}</span>
                )}
                <span>{tool.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Auth buttons (desktop) */}
        <div className="hidden sm:flex items-center gap-3 flex-shrink-0 ml-4">
          {mounted && isLoggedIn && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white">
                  {user.avatar}
                </span>
                <span className="text-xs font-semibold text-slate-700">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                id="nav-logout-btn"
              >
                Logout
              </button>
            </div>
          ) : mounted ? (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                id="nav-login-btn"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-all hover:shadow-md hover:shadow-indigo-300 hover:brightness-110"
                id="nav-signup-btn"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="h-8 w-24" />
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
          id="nav-mobile-toggle"
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Medium screens tool strip (for md screens where desktop nav is hidden) */}
      <div className="hidden md:flex lg:hidden border-t border-slate-100 bg-slate-50/50 px-4 py-2 justify-center gap-1">
        {tools.filter((t) => t.showInNav).map((tool) => {
          const href = `/${tool.slug}`;
          const isActive = pathname === href;
          return (
            <Link
              key={tool.slug}
              href={href}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {tool.svgIconPath ? (
                <span className={`flex h-4 w-4 items-center justify-center rounded bg-gradient-to-br ${tool.gradient}`}>
                  <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={tool.svgIconPath} />
                  </svg>
                </span>
              ) : (
                <span>{tool.icon}</span>
              )}
              <span>{tool.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 lg:hidden">
          <div className="py-2">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tools
            </p>
            <div className="grid grid-cols-2 gap-1">
              {tools.filter((t) => t.showInNav).map((tool) => {
                const href = `/${tool.slug}`;
                const isActive = pathname === href;
                return (
                  <Link
                    key={tool.slug}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tool.svgIconPath ? (
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded bg-gradient-to-br ${tool.gradient}`}>
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.svgIconPath} />
                        </svg>
                      </span>
                    ) : (
                      <span className="text-sm shrink-0">{tool.icon}</span>
                    )}
                    <span className="truncate">{tool.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3">
            {mounted && isLoggedIn && user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
                    {user.avatar}
                  </span>
                  <span className="text-sm font-medium text-slate-700">{user.name}</span>
                </div>
                <button
                  onClick={() => { logout(); setMobileOpen(false); }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100"
                >
                  Logout
                </button>
              </div>
            ) : mounted ? (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}

