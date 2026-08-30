// =============================================================================
// EasyFile — API & Mock Service Layer
// =============================================================================

import { apiClient, BackendUserData, CompressImageMetadata, CompressPdfMetadata } from "./apiClient";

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
    phone_number: data.phone_number,
    auth_provider: data.auth_provider,
    user_role: data.user_role,
  };
}

// =============================================================================
// TOOL API FUNCTIONS (Integrated with Backend)
// =============================================================================

export async function compressPdf(
  file: File,
  compression_level: string = "medium"
): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.compressPdf({
      file,
      compression_level,
    });
    const downloadUrl =
      typeof window !== "undefined" ? URL.createObjectURL(blob) : "";
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl,
      message: "Successfully compressed PDF",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to compress PDF.",
    };
  }
}

export async function excelToPdf(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.excelToPdf(file);
    const downloadUrl =
      typeof window !== "undefined" ? URL.createObjectURL(blob) : "";
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl,
      message: "Successfully converted Excel to PDF",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to convert Excel file.",
    };
  }
}

export async function resizeImage(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.resizeImage({
      file,
      width: 800,
      height: 600,
      unit: "px",
      maintain_aspect_ratio: true,
    });
    const downloadUrl = typeof window !== "undefined" ? URL.createObjectURL(blob) : "";
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl,
      message: "Successfully resized image",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to resize image.",
    };
  }
}

export async function convertJpgToPng(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.convertImage(file, "png");
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl: URL.createObjectURL(blob),
      message: "Successfully converted to PNG",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to convert image.",
    };
  }
}

export async function convertPngToJpg(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.convertImage(file, "jpg");
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl: URL.createObjectURL(blob),
      message: "Successfully converted to JPG",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to convert image.",
    };
  }
}

export async function convertJpgToWebp(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.convertImage(file, "webp");
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl: URL.createObjectURL(blob),
      message: "Successfully converted to WebP",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to convert image.",
    };
  }
}

export async function convertPngToIco(file: File): Promise<ProcessedFileResult> {
  try {
    const { blob, fileName } = await apiClient.convertImage(file, "ico");
    return {
      success: true,
      fileName,
      originalSize: formatBytes(file.size),
      processedSize: formatBytes(blob.size),
      downloadUrl: URL.createObjectURL(blob),
      message: "Successfully converted to ICO",
    };
  } catch (err: any) {
    return {
      success: false,
      fileName: file.name,
      originalSize: formatBytes(file.size),
      processedSize: "—",
      downloadUrl: "",
      message: err.message || "Failed to convert image.",
    };
  }
}

// =============================================================================
// REAL AUTH API INTEGRATION WITH BACKEND
// =============================================================================

/**
 * Real API call to POST /access/login
 */
export async function loginUser(
  email: string,
  password: string,
  user_role?: string
): Promise<AuthResult> {
  try {
    const data = await apiClient.login(email, password, user_role);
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
 * Real API call to POST /access/forget-password/otp/send
 */
export async function sendForgotPasswordOtp(
  email: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const msg = await apiClient.sendForgotPasswordOtp(email);
    return {
      success: true,
      message:
        typeof msg === "string"
          ? msg
          : "If an account exists with this email, an OTP has been sent.",
    };
  } catch (err: any) {
    return {
      success: false,
      error:
        err.message ||
        "Failed to send password reset code. Please try again.",
    };
  }
}

/**
 * Real API call to POST /access/forget-password/otp/verify
 */
export async function verifyForgotPasswordOtp(
  email: string,
  otp: string | number
): Promise<{
  success: boolean;
  message?: string;
  reset_token?: string;
  error?: string;
}> {
  try {
    const data = await apiClient.verifyForgotPasswordOtp(email, otp);
    return {
      success: true,
      message: data.message || "OTP verified successfully",
      reset_token: data.reset_token,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Invalid or expired OTP verification code.",
    };
  }
}

/**
 * Real API call to POST /access/forget-password/reset
 */
export async function resetForgotPassword(
  email: string,
  resetToken: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const data = await apiClient.resetPassword({
      email,
      reset_token: resetToken,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return {
      success: true,
      message: data.message || "Password reset successfully",
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to reset password. Please try again.",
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

/**
 * PATCH /access/user/update/{uuid}/
 * Update user profile details.
 */
export async function updateUser(
  uuid: string,
  payload: {
    username: string;
    full_name: string;
    phone_number: string;
    old_password?: string;
    new_password?: string;
  }
): Promise<AuthResult> {
  try {
    const data = await apiClient.updateUser(uuid, payload);
    return {
      success: true,
      user: mapBackendUser(data),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to update user details.",
    };
  }
}

/**
 * POST /access/logout
 * Send logout request to backend to invalidate token.
 */
export async function logoutUser(): Promise<void> {
  try {
    await apiClient.logout();
  } catch {
    // Proceed to clear client session even if server request fails
  }
}

/**
 * DELETE /access/user/delete
 * Permanently delete the user's account.
 */
export async function deleteUserAccount(): Promise<{ success: boolean; error?: string }> {
  try {
    await apiClient.deleteUser();
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to delete account. Please try again.",
    };
  }
}

/**
 * GET /filetools/convert-img/
 * Fetch dynamic list of target extensions supported by backend.
 */
export async function fetchImageConvertMetadata(): Promise<Array<{ id: string; identity: string }>> {
  try {
    const data = await apiClient.getImageConvertMetadata();
    if (data && Array.isArray(data.target_ext)) {
      return data.target_ext;
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * GET /filetools/resize-img
 * Fetch dynamic list of units supported by backend.
 */
export async function fetchImageResizeMetadata(): Promise<Array<{ id: string; identity: string }>> {
  try {
    const data = await apiClient.getImageResizeMetadata();
    if (data && Array.isArray(data.units) && data.units.length > 0) {
      return data.units;
    }
    return [
      { id: "px", identity: "Pixels" },
      { id: "percent", identity: "Percentage" },
    ];
  } catch {
    return [
      { id: "px", identity: "Pixels" },
      { id: "percent", identity: "Percentage" },
    ];
  }
}

/**
 * GET /filetools/compress-img
 * Fetch dynamic compression levels, quality range, and default level from backend.
 */
export async function fetchImageCompressMetadata(): Promise<CompressImageMetadata> {
  const fallback: CompressImageMetadata = {
    compression_levels: [
      { id: "low", identity: "Low" },
      { id: "medium", identity: "Medium" },
      { id: "high", identity: "High" },
    ],
    compression_levels_quality: [
      { id: 80, identity: "Low" },
      { id: 60, identity: "Medium" },
      { id: 35, identity: "High" },
    ],
    quality_range: {
      min: 1,
      max: 95,
    },
    default_level: "medium",
  };

  try {
    const data = await apiClient.getImageCompressMetadata();
    if (data && Array.isArray(data.compression_levels) && data.compression_levels.length > 0) {
      return {
        compression_levels: data.compression_levels,
        compression_levels_quality: Array.isArray(data.compression_levels_quality)
          ? data.compression_levels_quality
          : fallback.compression_levels_quality,
        quality_range: data.quality_range || { min: 1, max: 95 },
        default_level: data.default_level || "medium",
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}
/**
 * GET /filetools/compress-pdf
 * Fetch compression levels and default level for PDF compression.
 */
export async function fetchPdfCompressMetadata(): Promise<CompressPdfMetadata> {
  const fallback: CompressPdfMetadata = {
    compression_levels: [
      { id: "low", identity: "Low" },
      { id: "medium", identity: "Medium" },
      { id: "high", identity: "High" },
    ],
    default_level: "medium",
  };
  try {
    const data = await apiClient.getPdfCompressMetadata();
    if (data && Array.isArray(data.compression_levels) && data.compression_levels.length > 0) {
      return {
        compression_levels: data.compression_levels,
        default_level: data.default_level || "medium",
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}
