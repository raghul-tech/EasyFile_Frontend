"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/src/context/AuthContext";

interface UserSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserSettingsDrawer({ isOpen, onClose }: UserSettingsDrawerProps) {
  const { user, updateUser } = useAuth();
  
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync state when drawer opens or user details load
  useEffect(() => {
    if (isOpen && user) {
      setUsername(user.username || "");
      setFullName(user.name || "");
      setPhoneNumber(user.phone_number || "");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, user]);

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

  if (!isOpen || !user) return null;

  const isGoogleUser = user.auth_provider?.id === "google" || 
                       (typeof user.auth_provider === "string" && user.auth_provider === "google");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Basic Validation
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
      const payload: any = {
        username: username.trim(),
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
      };

      if (!isGoogleUser && newPassword) {
        payload.old_password = oldPassword;
        payload.new_password = newPassword;
      }

      const res = await updateUser(payload);
      if (res.success) {
        setSuccessMsg("Account details updated successfully.");
        // Clear passwords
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

  return createPortal(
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
              Manage your profile and security credentials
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
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Profile Avatar Card */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-100">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white shadow-sm shadow-indigo-100">
                {user.avatar}
              </span>
              <div>
                <h3 className="font-semibold text-slate-900 leading-tight">
                  {fullName || user.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                <div className="mt-1.5 flex gap-1.5 flex-wrap">
                  <span className="inline-flex items-center rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                    Role: {typeof user.user_role === "object" && user.user_role ? user.user_role.identity : String(user.user_role || "User")}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                    Auth: {isGoogleUser ? "Google" : "Email"}
                  </span>
                </div>
              </div>
            </div>

            {/* Notification messages */}
            {errorMsg && (
              <div className="rounded-lg bg-rose-50 p-3 border border-rose-200/50 flex items-start gap-2">
                <svg className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-xs font-medium text-rose-800">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200/50 flex items-start gap-2">
                <svg className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-xs font-medium text-emerald-800">{successMsg}</span>
              </div>
            )}

            {/* Basic Info Fields */}
            <div className="space-y-4">
              <div>
                <label htmlFor="settings-fullname" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Full Name
                </label>
                <input
                  type="text"
                  id="settings-fullname"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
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
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. johndoe"
                />
              </div>

              <div>
                <label htmlFor="settings-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="settings-phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. +1 555-0100"
                />
              </div>
            </div>

            {/* Password Management */}
            {!isGoogleUser ? (
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Change Password
                </h4>
                
                <div>
                  <label htmlFor="settings-old-password" className="block text-xs font-medium text-slate-600">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="settings-old-password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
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
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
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
                    className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            ) : (
              <div className="border-t border-slate-100 pt-5">
                <div className="rounded-lg bg-indigo-50/50 p-3.5 border border-indigo-100 flex items-start gap-2.5">
                  <svg className="h-5 w-5 text-indigo-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h5 className="text-xs font-semibold text-indigo-900">Google Authentication</h5>
                    <p className="text-xs text-indigo-700/80 mt-0.5 leading-relaxed">
                      Your account is managed via Google Sign-In. Password and credential updates should be made in your Google account settings.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="border-t border-slate-100 pt-5 flex items-center justify-end gap-3">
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
}
