// =============================================================================
// EasyFile — API & Mock Service Layer
// =============================================================================

import { apiClient, BackendUserData } from "./apiClient";

export interface ProcessedFileResult {
  success: boolean;
  fileName: string;
  originalSize: string;
  processedSize: string;
  downloadUrl: string;
  message: string;
}

export interface AuthResult {
  success: boolean;
  user?: {
    id: string | number;
    uuid?: string;
    name: string;
    email: string;
    username?: string;
    avatar: string;
    token?: string;
  };
  error?: string;
}

// ---------------------------------------------------------------------------
// Helper: simulate network delay
// ---------------------------------------------------------------------------
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Helper: check if a filename should trigger a mock error
// ---------------------------------------------------------------------------
function shouldFail(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return lower.includes("error") || lower.includes("fail");
}

// ---------------------------------------------------------------------------
// Helper: format bytes to human-readable string
// ---------------------------------------------------------------------------
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

// ---------------------------------------------------------------------------
// Helper: Map Backend User Data to Auth Shape
// ---------------------------------------------------------------------------
function mapBackendUser(data: BackendUserData) {
  return {
    id: data.id,
    uuid: data.uuid,
    name: data.full_name || data.username || data.email.split("@")[0],
    email: data.email,
    username: data.username,
    token: data.token,
    avatar: (data.full_name || data.email).charAt(0).toUpperCase(),
  };
}

// =============================================================================
// TOOL API FUNCTIONS
// =============================================================================

// TODO: replace with real API call to POST /api/tools/compress-pdf
export async function compressPdf(file: File): Promise<ProcessedFileResult> {
  await delay(1800);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to compress PDF. The file may be corrupted or password-protected.",
    };
  }

  const compressedSize = Math.round(file.size * 0.45);
  return {
    success: true,
    fileName: file.name.replace(".pdf", "_compressed.pdf"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(compressedSize),
    downloadUrl: "#mock-download",
    message: `Compressed by ${Math.round((1 - compressedSize / file.size) * 100)}%`,
  };
}

// TODO: replace with real API call to POST /api/tools/excel-to-pdf
export async function excelToPdf(file: File): Promise<ProcessedFileResult> {
  await delay(2000);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert Excel file. Unsupported format or corrupted file.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(xlsx?|csv)$/i, ".pdf"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 1.2)),
    downloadUrl: "#mock-download",
    message: "Successfully converted to PDF",
  };
}

// TODO: replace with real API call to POST /api/tools/resize-image
export async function resizeImage(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to resize image. The file format is not supported.",
    };
  }

  const resizedSize = Math.round(file.size * 0.6);
  return {
    success: true,
    fileName: file.name.replace(/\.(\w+)$/, "_resized.$1"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(resizedSize),
    downloadUrl: "#mock-download",
    message: "Resized to 1280×720",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertJpgToPng(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(jpe?g)$/i, ".png"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 1.4)),
    downloadUrl: "#mock-download",
    message: "Successfully converted JPG → PNG",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertPngToJpg(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.png$/i, ".jpg"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 0.5)),
    downloadUrl: "#mock-download",
    message: "Successfully converted PNG → JPG",
  };
}

// TODO: replace with real API call to POST /api/tools/convert-image
export async function convertJpgToWebp(file: File): Promise<ProcessedFileResult> {
  await delay(1500);

  if (shouldFail(file.name)) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: "Failed to convert image. The file may be corrupted.",
    };
  }

  return {
    success: true,
    fileName: file.name.replace(/\.(jpe?g)$/i, ".webp"),
    originalSize: formatBytes(file.size),
    processedSize: formatBytes(Math.round(file.size * 0.35)),
    downloadUrl: "#mock-download",
    message: "Successfully converted JPG → WebP",
  };
}

// =============================================================================
// REAL AUTH API INTEGRATION WITH BACKEND
// =============================================================================

/**
 * Real API call to POST /access/login
 */
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const data = await apiClient.login(email, password);
    return {
      success: true,
      user: mapBackendUser(data),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Invalid email or password. Please try again.",
    };
  }
}

/**
 * Real API call to GET /access/google/login
 */
export async function loginWithGoogle(): Promise<AuthResult> {
  try {
    const data = await apiClient.getGoogleLoginUrl();
    if (data && data.url) {
      window.location.href = data.url;
      return { success: true };
    }
    return { success: false, error: "Failed to get Google login URL." };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Google sign-in error. Please try again.",
    };
  }
}

/**
 * Real API call to POST /access/signup/otp/send
 */
export async function sendOtp(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const msg = await apiClient.sendSignupOtp(
      fullName,
      email,
      password,
      confirmPassword
    );
    return {
      success: true,
      message: typeof msg === "string" ? msg : "OTP sent successfully",
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to send OTP code. Please try again.",
    };
  }
}

/**
 * Real API call to POST /access/signup/otp/verify
 */
export async function verifyOtp(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
  otp: string
): Promise<AuthResult> {
  try {
    const data = await apiClient.verifySignupOtp(
      fullName,
      email,
      password,
      confirmPassword,
      otp
    );
    return {
      success: true,
      user: mapBackendUser(data),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Invalid OTP code. Please try again.",
    };
  }
}

/**
 * POST /access/google/exchange
 * Call this on the /auth/callback page with the `google_id` query param.
 * The backend redirects to: http://localhost:3000/auth/callback?google_id=<id>
 */
export async function googleExchangeUser(
  googleId: string
): Promise<AuthResult> {
  try {
    const data = await apiClient.googleExchange(googleId);
    return { success: true, user: mapBackendUser(data) };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Google exchange failed. Please try again.",
    };
  }
}

/**
 * GET /access/base-info
 * Validate the stored token and return current user data.
 * Used by AuthContext on mount to confirm the session is still valid.
 */
export async function fetchBaseInfo(): Promise<AuthResult> {
  try {
    const data = await apiClient.fetchBaseInfo();
    return { success: true, user: mapBackendUser(data) };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Session expired. Please log in again.",
    };
  }
}
