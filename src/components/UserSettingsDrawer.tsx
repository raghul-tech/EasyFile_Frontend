"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";

// ── Country Code Types & Fallback Data ────────────────────────────────────────
interface CountryCode {
  name: string;
  code: string;    // ISO 3166-1 alpha-2 (e.g. "US")
  dialCode: string; // e.g. "+1"
  flag: string;     // emoji flag
}

// Static fallback — comprehensive list of common countries
const FALLBACK_COUNTRIES: CountryCode[] = [
  { name: "India", code: "IN", dialCode: "+91", flag: "🇮🇳" },
  { name: "United States", code: "US", dialCode: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "GB", dialCode: "+44", flag: "🇬🇧" },
  { name: "Canada", code: "CA", dialCode: "+1", flag: "🇨🇦" },
  { name: "Australia", code: "AU", dialCode: "+61", flag: "🇦🇺" },
  { name: "Germany", code: "DE", dialCode: "+49", flag: "🇩🇪" },
  { name: "France", code: "FR", dialCode: "+33", flag: "🇫🇷" },
  { name: "Japan", code: "JP", dialCode: "+81", flag: "🇯🇵" },
  { name: "China", code: "CN", dialCode: "+86", flag: "🇨🇳" },
  { name: "Brazil", code: "BR", dialCode: "+55", flag: "🇧🇷" },
  { name: "South Korea", code: "KR", dialCode: "+82", flag: "🇰🇷" },
  { name: "Italy", code: "IT", dialCode: "+39", flag: "🇮🇹" },
  { name: "Spain", code: "ES", dialCode: "+34", flag: "🇪🇸" },
  { name: "Mexico", code: "MX", dialCode: "+52", flag: "🇲🇽" },
  { name: "Russia", code: "RU", dialCode: "+7", flag: "🇷🇺" },
  { name: "South Africa", code: "ZA", dialCode: "+27", flag: "🇿🇦" },
  { name: "Nigeria", code: "NG", dialCode: "+234", flag: "🇳🇬" },
  { name: "United Arab Emirates", code: "AE", dialCode: "+971", flag: "🇦🇪" },
  { name: "Saudi Arabia", code: "SA", dialCode: "+966", flag: "🇸🇦" },
  { name: "Singapore", code: "SG", dialCode: "+65", flag: "🇸🇬" },
  { name: "Malaysia", code: "MY", dialCode: "+60", flag: "🇲🇾" },
  { name: "Indonesia", code: "ID", dialCode: "+62", flag: "🇮🇩" },
  { name: "Thailand", code: "TH", dialCode: "+66", flag: "🇹🇭" },
  { name: "Philippines", code: "PH", dialCode: "+63", flag: "🇵🇭" },
  { name: "Pakistan", code: "PK", dialCode: "+92", flag: "🇵🇰" },
  { name: "Bangladesh", code: "BD", dialCode: "+880", flag: "🇧🇩" },
  { name: "Sri Lanka", code: "LK", dialCode: "+94", flag: "🇱🇰" },
  { name: "Nepal", code: "NP", dialCode: "+977", flag: "🇳🇵" },
  { name: "New Zealand", code: "NZ", dialCode: "+64", flag: "🇳🇿" },
  { name: "Netherlands", code: "NL", dialCode: "+31", flag: "🇳🇱" },
  { name: "Sweden", code: "SE", dialCode: "+46", flag: "🇸🇪" },
  { name: "Switzerland", code: "CH", dialCode: "+41", flag: "🇨🇭" },
  { name: "Ireland", code: "IE", dialCode: "+353", flag: "🇮🇪" },
  { name: "Portugal", code: "PT", dialCode: "+351", flag: "🇵🇹" },
  { name: "Poland", code: "PL", dialCode: "+48", flag: "🇵🇱" },
  { name: "Turkey", code: "TR", dialCode: "+90", flag: "🇹🇷" },
  { name: "Egypt", code: "EG", dialCode: "+20", flag: "🇪🇬" },
  { name: "Kenya", code: "KE", dialCode: "+254", flag: "🇰🇪" },
  { name: "Argentina", code: "AR", dialCode: "+54", flag: "🇦🇷" },
  { name: "Colombia", code: "CO", dialCode: "+57", flag: "🇨🇴" },
  { name: "Chile", code: "CL", dialCode: "+56", flag: "🇨🇱" },
  { name: "Israel", code: "IL", dialCode: "+972", flag: "🇮🇱" },
  { name: "Vietnam", code: "VN", dialCode: "+84", flag: "🇻🇳" },
  { name: "Taiwan", code: "TW", dialCode: "+886", flag: "🇹🇼" },
  { name: "Hong Kong", code: "HK", dialCode: "+852", flag: "🇭🇰" },
  { name: "Norway", code: "NO", dialCode: "+47", flag: "🇳🇴" },
  { name: "Denmark", code: "DK", dialCode: "+45", flag: "🇩🇰" },
  { name: "Finland", code: "FI", dialCode: "+358", flag: "🇫🇮" },
  { name: "Belgium", code: "BE", dialCode: "+32", flag: "🇧🇪" },
  { name: "Austria", code: "AT", dialCode: "+43", flag: "🇦🇹" },
  { name: "Greece", code: "GR", dialCode: "+30", flag: "🇬🇷" },
  { name: "Czech Republic", code: "CZ", dialCode: "+420", flag: "🇨🇿" },
  { name: "Romania", code: "RO", dialCode: "+40", flag: "🇷🇴" },
  { name: "Ukraine", code: "UA", dialCode: "+380", flag: "🇺🇦" },
  { name: "Peru", code: "PE", dialCode: "+51", flag: "🇵🇪" },
  { name: "Qatar", code: "QA", dialCode: "+974", flag: "🇶🇦" },
  { name: "Kuwait", code: "KW", dialCode: "+965", flag: "🇰🇼" },
  { name: "Bahrain", code: "BH", dialCode: "+973", flag: "🇧🇭" },
  { name: "Oman", code: "OM", dialCode: "+968", flag: "🇴🇲" },
];

// Convert ISO alpha-2 code to flag emoji
function isoToFlag(iso: string): string {
  return [...iso.toUpperCase()]
    .map((c) => String.fromCodePoint(0x1f1e6 - 65 + c.charCodeAt(0)))
    .join("");
}

// Parse a stored phone number like "+911234567890" into { dialCode, localNumber }
function parsePhoneNumber(
  phone: string,
  countries: CountryCode[]
): { dialCode: string; localNumber: string } {
  if (!phone || !phone.startsWith("+")) {
    return { dialCode: "+91", localNumber: phone || "" };
  }
  // Try matching longest dial codes first (e.g. +880 before +8)
  const sorted = [...countries].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );
  for (const c of sorted) {
    if (phone.startsWith(c.dialCode)) {
      return { dialCode: c.dialCode, localNumber: phone.slice(c.dialCode.length) };
    }
  }
  return { dialCode: "+91", localNumber: phone };
}

interface UserSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserSettingsDrawer({ isOpen, onClose }: UserSettingsDrawerProps) {
  const { user, updateUser, deleteAccount } = useAuth();
  const router = useRouter();
  
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [localPhone, setLocalPhone] = useState("");
  const [selectedDialCode, setSelectedDialCode] = useState("+91");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Country codes state
  const [countries, setCountries] = useState<CountryCode[]>(FALLBACK_COUNTRIES);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const countrySearchRef = useRef<HTMLInputElement>(null);

  // Fetch country codes from CountriesNow API (with fallback)
  // Only fetched when a user is authenticated — avoids unnecessary external
  // API calls for unauthenticated visitors.
  useEffect(() => {
    if (!user) return; // ← skip if not logged in
    let cancelled = false;
    async function fetchCountries() {
      try {
        const res = await fetch(
          "https://countriesnow.space/api/v0.1/countries/codes"
        );
        if (!res.ok) throw new Error("API error");
        const json = await res.json();
        if (json.error || !json.data) throw new Error("API returned error");
        const parsed: CountryCode[] = json.data
          .filter(
            (c: any) =>
              c.dial_code &&
              c.code &&
              c.name
          )
          .map((c: any) => ({
            name: c.name,
            code: c.code,
            dialCode: c.dial_code.replace(/\s/g, ""), // remove spaces like "+1 684" → "+1684"
            flag: isoToFlag(c.code),
          }))
          .sort((a: CountryCode, b: CountryCode) =>
            a.name.localeCompare(b.name)
          );
        if (!cancelled && parsed.length > 0) {
          setCountries(parsed);
        }
      } catch {
        // Use fallback — already set as default
      }
    }
    fetchCountries();
    return () => { cancelled = true; };
  }, [user]); // re-run if auth state changes

  // Sync state when drawer opens or user details load
  useEffect(() => {
    if (isOpen && user) {
      setUsername(user.username || "");
      setFullName(user.name || "");
      // Parse existing phone number into dial code + local number
      const { dialCode, localNumber } = parsePhoneNumber(
        user.phone_number || "",
        countries
      );
      setSelectedDialCode(dialCode);
      setLocalPhone(localNumber);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, user, countries]);

  // Close country dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target as Node)
      ) {
        setShowCountryDropdown(false);
        setCountrySearch("");
      }
    }
    if (showCountryDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      // Focus search input when dropdown opens
      setTimeout(() => countrySearchRef.current?.focus(), 50);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showCountryDropdown]);

  // Handle escape key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered countries for search
  const filteredCountries = useMemo(() => {
    if (!countrySearch.trim()) return countries;
    const q = countrySearch.toLowerCase();
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countries, countrySearch]);

  // Currently selected country object
  const selectedCountry = useMemo(
    () =>
      countries.find((c) => c.dialCode === selectedDialCode) || {
        name: "India",
        code: "IN",
        dialCode: "+91",
        flag: "🇮🇳",
      },
    [countries, selectedDialCode]
  );

  if (!isOpen || !user) return null;

  const isGoogleUser = user.auth_provider?.id === "google" || 
                       (typeof user.auth_provider === "string" && user.auth_provider === "google");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim()) {
      setErrorMsg("Username is required.");
      return;
    }
    if (!fullName.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }

    if (!isGoogleUser && (oldPassword || newPassword || confirmPassword)) {
      if (!oldPassword) {
        setErrorMsg("Please enter your current password to set a new password.");
        return;
      }
      if (newPassword.length < 6) {
        setErrorMsg("New password must be at least 6 characters long.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg("New passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      // Combine dial code + local number into full phone number
      const fullPhone = localPhone.trim()
        ? selectedDialCode + localPhone.trim()
        : "";

      const payload: any = {
        username: username.trim(),
        full_name: fullName.trim(),
        phone_number: fullPhone,
      };

      if (!isGoogleUser && newPassword) {
        payload.old_password = oldPassword;
        payload.new_password = newPassword;
      }

      const res = await updateUser(payload);
      if (res.success) {
        setSuccessMsg("Account details updated successfully.");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setErrorMsg(res.error || "Failed to update settings.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const drawerPortal = createPortal(
    <div className="fixed inset-0 z-[9999] flex justify-end overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col h-full transform transition-transform duration-300 ease-out ring-1 ring-slate-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900" id="slide-over-title">
              Account Settings
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage your profile and security
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            id="close-settings-btn"
            aria-label="Close panel"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit}>
            
            {/* ── Profile Hero Section ────────────────────────────────── */}
            <div className="flex flex-col items-center px-6 pt-8 pb-6 bg-gradient-to-b from-slate-50 to-white">
              {/* Large Avatar */}
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-3xl font-bold text-white shadow-lg shadow-indigo-200/50 ring-4 ring-white">
                {user.avatar}
              </span>

              {/* Name */}
              <h3 className="mt-4 text-lg font-bold text-slate-900 leading-tight text-center">
                {fullName || user.name}
              </h3>

              {/* Email */}
              <p className="mt-0.5 text-sm text-slate-500">{user.email}</p>

              {/* Badges row */}
              <div className="mt-3 flex items-center gap-2 flex-wrap justify-center">
                {/* Auth Provider badge */}
                {isGoogleUser ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200/80">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200/80">
                    <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Email
                  </span>
                )}

                {/* Verified badge */}
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                  <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Verified
                </span>

                {/* Role badge */}
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                  {typeof user.user_role === "object" && user.user_role ? user.user_role.identity : String(user.user_role || "User")}
                </span>
              </div>
            </div>

            {/* ── Notification messages ──────────────────────────────── */}
            <div className="px-6">
              {errorMsg && (
                <div className="mt-4 rounded-lg bg-rose-50 p-3 border border-rose-200/50 flex items-start gap-2">
                  <svg className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="text-xs font-medium text-rose-800">{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mt-4 rounded-lg bg-emerald-50 p-3 border border-emerald-200/50 flex items-start gap-2">
                  <svg className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs font-medium text-emerald-800">{successMsg}</span>
                </div>
              )}
            </div>

            {/* ── Form Fields ───────────────────────────────────────── */}
            <div className="px-6 pt-6 pb-2 space-y-4">
              <div>
                <label htmlFor="settings-fullname" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Full Name
                </label>
                <input
                  type="text"
                  id="settings-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label htmlFor="settings-username" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Username
                </label>
                <input
                  type="text"
                  id="settings-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="e.g. johndoe"
                />
              </div>

              <div>
                <label htmlFor="settings-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Phone Number
                </label>
                <div className="mt-1 flex gap-0" ref={countryDropdownRef}>
                  {/* Country Code Selector */}
                  <div className="relative">
                    <button
                      type="button"
                      id="country-code-selector"
                      onClick={() => {
                        setShowCountryDropdown(!showCountryDropdown);
                        setCountrySearch("");
                      }}
                      className="flex items-center gap-1.5 h-full rounded-l-lg border border-r-0 border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 min-w-[90px]"
                      aria-haspopup="listbox"
                      aria-expanded={showCountryDropdown}
                    >
                      <span className="text-base leading-none">{selectedCountry.flag}</span>
                      <span className="font-medium text-xs text-slate-700">{selectedCountry.dialCode}</span>
                      <svg className={`h-3.5 w-3.5 text-slate-400 transition-transform ${showCountryDropdown ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Country Dropdown */}
                    {showCountryDropdown && (
                      <div
                        className="absolute left-0 top-full mt-1 z-[100] w-72 max-h-64 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200 border border-slate-100 animate-in fade-in slide-in-from-top-1 duration-150"
                        role="listbox"
                        aria-label="Select country code"
                      >
                        {/* Search input */}
                        <div className="sticky top-0 bg-white p-2 border-b border-slate-100">
                          <div className="relative">
                            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                              ref={countrySearchRef}
                              type="text"
                              value={countrySearch}
                              onChange={(e) => setCountrySearch(e.target.value)}
                              placeholder="Search country..."
                              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-700 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                              id="country-search-input"
                            />
                          </div>
                        </div>

                        {/* Country list */}
                        <div className="overflow-y-auto max-h-48 py-1">
                          {filteredCountries.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-slate-400 text-center">No countries found</div>
                          ) : (
                            filteredCountries.map((country) => (
                              <button
                                key={country.code}
                                type="button"
                                role="option"
                                aria-selected={country.dialCode === selectedDialCode}
                                onClick={() => {
                                  setSelectedDialCode(country.dialCode);
                                  setShowCountryDropdown(false);
                                  setCountrySearch("");
                                }}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-indigo-50 transition-colors ${
                                  country.dialCode === selectedDialCode
                                    ? "bg-indigo-50 text-indigo-700"
                                    : "text-slate-700"
                                }`}
                              >
                                <span className="text-base leading-none shrink-0">{country.flag}</span>
                                <span className="truncate text-xs font-medium flex-1">{country.name}</span>
                                <span className="text-xs text-slate-400 font-mono shrink-0">{country.dialCode}</span>
                                {country.dialCode === selectedDialCode && (
                                  <svg className="h-3.5 w-3.5 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Phone Number Input */}
                  <input
                    type="tel"
                    id="settings-phone"
                    value={localPhone}
                    onChange={(e) => {
                      // Only allow digits, max 10
                      const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setLocalPhone(val);
                    }}
                    className="block flex-1 min-w-0 rounded-r-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="10 digit number"
                    maxLength={10}
                    inputMode="numeric"
                  />
                </div>
                {/* Helper text */}
                <p className="mt-1 text-[10px] text-slate-400">
                  {localPhone.trim() ? (
                    <>
                      Full number: <span className="font-mono font-medium text-slate-500">{selectedDialCode}{localPhone}</span>
                    </>
                  ) : (
                    "Select country code and enter your phone number"
                  )}
                </p>
              </div>
            </div>

            {/* ── Password Fields (non-Google users only) ────────────── */}
            {!isGoogleUser && (
              <div className="px-6 pt-4 pb-2 space-y-4">
                <div className="border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Change Password
                  </h4>
                </div>

                <div>
                  <label htmlFor="settings-old-password" className="block text-xs font-medium text-slate-600">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="settings-old-password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label htmlFor="settings-new-password" className="block text-xs font-medium text-slate-600">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="settings-new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="Min 6 characters"
                  />
                </div>

                <div>
                  <label htmlFor="settings-confirm-password" className="block text-xs font-medium text-slate-600">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="settings-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}

            {/* ── Danger Zone — Delete Account ─────────────────────────── */}
            <div className="px-6 pt-4 pb-2">
              <div className="border-t border-rose-100 pt-5">
                <h4 className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Danger Zone
                </h4>
                <p className="mt-1.5 text-xs text-slate-500">
                  Once you delete your account, there is no going back. All your data will be permanently removed.
                </p>
                <button
                  type="button"
                  id="delete-account-btn"
                  onClick={() => { setDeleteError(null); setShowDeleteConfirm(true); }}
                  className="mt-3 w-full rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:border-rose-300 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete My Account
                </button>
              </div>
            </div>

            {/* ── Submit Button ──────────────────────────────────────── */}
            <div className="px-6 py-5 border-t border-slate-100 mt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-100 hover:brightness-105 active:scale-98 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-1.5 h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );

  // ── Delete Confirmation Modal ────────────────────────────────────────
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteAccount();
      if (result.success) {
        setShowDeleteConfirm(false);
        onClose();
        router.push("/");
      } else {
        setDeleteError(result.error || "Failed to delete account.");
      }
    } catch (err: any) {
      setDeleteError(err.message || "An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  };

  const deleteModal = showDeleteConfirm
    ? createPortal(
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => { if (!isDeleting) setShowDeleteConfirm(false); }}
            aria-hidden="true"
          />

          {/* Modal */}
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Icon */}
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
              <svg className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>

            {/* Content */}
            <h3 id="delete-confirm-title" className="mt-4 text-center text-base font-bold text-slate-900">
              Delete Account?
            </h3>
            <p className="mt-2 text-center text-sm text-slate-500">
              This action is <span className="font-semibold text-rose-600">permanent</span> and cannot be undone. All your data, files, and settings will be erased.
            </p>

            {/* Error message */}
            {deleteError && (
              <div className="mt-3 rounded-lg bg-rose-50 p-2.5 border border-rose-200/50 flex items-start gap-2">
                <svg className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-xs font-medium text-rose-800">{deleteError}</span>
              </div>
            )}

            {/* Actions */}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                id="cancel-delete-btn"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-btn"
                disabled={isDeleting}
                onClick={handleDeleteAccount}
                className="flex-1 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-200 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-1.5"
              >
                {isDeleting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Deleting...
                  </>
                ) : (
                  "Yes, Delete"
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      {drawerPortal}
      {deleteModal}
    </>
  );
}
