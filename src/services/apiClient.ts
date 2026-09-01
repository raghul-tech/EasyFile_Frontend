import axios, { AxiosInstance, AxiosResponse } from "axios";
import API from "./api";
import { getCookie, CookieKeys } from "./cookie";

// ---------------------------------------------------------------------------
// Unified API Response Schema
// ---------------------------------------------------------------------------
export interface BaseApiResponse<T = any> {
  status: "success" | "error" | string;
  data: T;
  action_code?: string;
}

export interface BackendUserData {
  id: number;
  uuid: string;
  token: string;
  email: string;
  full_name: string;
  username: string;
  user_role?: {
    id: string;
    identity: string;
  } | string;
  auth_provider?: {
    id: string;
    identity: string;
  } | null;
  phone_number?: string | null;
  email_verified?: boolean;
  email_verified_at?: string;
  last_login?: string;
  is_active?: boolean;
  is_deleted?: boolean;
}

export interface GoogleLoginResponse {
  url: string;
}

export interface VerifyForgotPasswordResponse {
  message: string;
  reset_token: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface TargetExtensionItem {
  id: string;
  identity: string;
}

export interface ConvertImageMetadata {
  target_ext: TargetExtensionItem[];
}

export interface ResizeUnitItem {
  id: string;
  identity: string;
}

export interface ResizeImageMetadata {
  units: ResizeUnitItem[];
}

export interface ResizeImageParams {
  file: File;
  width: number | string;
  height: number | string;
  unit: string;
  maintain_aspect_ratio: boolean;
}

export interface CompressionLevelItem {
  id: string;
  identity: string;
}

export interface CompressionLevelQualityItem {
  id: number;
  identity: string;
}

export interface QualityRange {
  min: number;
  max: number;
}

export interface CompressImageMetadata {
  compression_levels: CompressionLevelItem[];
  compression_levels_quality?: CompressionLevelQualityItem[];
  quality_range: QualityRange;
  default_level: string;
}

export interface CompressImageParams {
  file: File;
  compression_level?: string;
  quality?: number;
}

// PDF Compress types
export interface CompressPdfMetadata {
  compression_levels: CompressionLevelItem[];
  default_level: string;
}

export interface CompressPdfParams {
  file: File;
  compression_level: string;
}

// In-memory cache to ensure metadata endpoints are called only once
let convertMetaCache: Promise<ConvertImageMetadata> | null = null;
let resizeMetaCache: Promise<ResizeImageMetadata> | null = null;
let compressMetaCache: Promise<CompressImageMetadata> | null = null;
let compressPdfMetaCache: Promise<CompressPdfMetadata> | null = null;

/**
 * Helper function to parse error message from any backend JSON payload.
 * Supports:
 * - { "non_field_errors": ["Invalid password"] }
 * - { "error": ["Invalid password"] }
 * - { "error": "Invalid password" }
 * - { "message": "..." } or { "detail": "..." }
 * - Nested payloads under "data": { "data": { ... } }
 * - Field error maps: { "password": ["This field is required."] }
 */
export function parseApiErrorPayload(
  payload: any,
  defaultFallback = "Request failed. Please try again."
): string {
  if (!payload) return defaultFallback;
  if (typeof payload === "string") return payload;

  // 1. Direct non_field_errors (Array or string)
  if (Array.isArray(payload.non_field_errors) && payload.non_field_errors.length > 0) {
    return payload.non_field_errors.map((e: any) => String(e)).join(" ");
  }
  if (typeof payload.non_field_errors === "string" && payload.non_field_errors.trim()) {
    return payload.non_field_errors;
  }

  // 2. Direct error (Array or string)
  if (Array.isArray(payload.error) && payload.error.length > 0) {
    return payload.error.map((e: any) => String(e)).join(" ");
  }
  if (typeof payload.error === "string" && payload.error.trim()) {
    return payload.error;
  }

  // 3. Nested within data object
  if (payload.data && typeof payload.data === "object") {
    if (Array.isArray(payload.data.non_field_errors) && payload.data.non_field_errors.length > 0) {
      return payload.data.non_field_errors.map((e: any) => String(e)).join(" ");
    }
    if (typeof payload.data.non_field_errors === "string" && payload.data.non_field_errors.trim()) {
      return payload.data.non_field_errors;
    }
    if (Array.isArray(payload.data.error) && payload.data.error.length > 0) {
      return payload.data.error.map((e: any) => String(e)).join(" ");
    }
    if (typeof payload.data.error === "string" && payload.data.error.trim()) {
      return payload.data.error;
    }
    if (typeof payload.data.message === "string" && payload.data.message.trim()) {
      return payload.data.message;
    }
    if (typeof payload.data.detail === "string" && payload.data.detail.trim()) {
      return payload.data.detail;
    }
  }

  // 4. Data is a direct string
  if (typeof payload.data === "string" && payload.data.trim()) {
    return payload.data;
  }

  // 5. Direct message / detail
  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }
  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }

  // 6. Iterate through dictionary fields (e.g. { username: ["User exists"], password: ["Too short"] })
  const targetObj = payload.data && typeof payload.data === "object" ? payload.data : payload;
  const messages: string[] = [];
  for (const [key, val] of Object.entries(targetObj)) {
    if (key === "status" || key === "action_code") continue;
    if (Array.isArray(val)) {
      messages.push(...val.map((v) => String(v)));
    } else if (typeof val === "string") {
      messages.push(val);
    }
  }

  if (messages.length > 0) {
    return messages.join(" ");
  }

  return defaultFallback;
}

/**
 * Helper function to extract a clear error message from a fetch Response object.
 */
export async function extractErrorMessage(
  response: Response,
  defaultFallback = "Request failed. Please try again."
): Promise<string> {
  try {
    const errJson = await response.json();
    return parseApiErrorPayload(errJson, response.statusText || defaultFallback);
  } catch {
    return response.statusText || defaultFallback;
  }
}

// ---------------------------------------------------------------------------
// Reusable API Client Class
// ---------------------------------------------------------------------------
export class ApiClient {
  private client: AxiosInstance;

  constructor() {
    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
    this.client = axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Attach stored bearer token to every request if present
    this.client.interceptors.request.use((config) => {
      if (typeof window !== "undefined") {
        const token = getCookie(CookieKeys.USER_TOKEN) || getCookie(CookieKeys.ADMIN_TOKEN);
        if (token) {
          config.headers.Authorization = `Token ${token}`;
        }
      }
      return config;
    });
  }

  /**
   * Helper to retrieve auth headers for standard fetch calls
   */
  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (typeof window !== "undefined") {
      const token = getCookie(CookieKeys.USER_TOKEN) || getCookie(CookieKeys.ADMIN_TOKEN);
      if (token) {
        headers["Authorization"] = `Token ${token}`;
      }
    }
    return headers;
  }

  /**
   * Reusable response handler for Axios requests.
   * Extracts `data` on "success" or throws an Error with the backend message.
   */
  private async handleResponse<T>(
    requestPromise: Promise<AxiosResponse<BaseApiResponse<T>>>
  ): Promise<T> {
    try {
      const response = await requestPromise;
      const resData = response.data;

      if (resData && resData.status === "success") {
        return resData.data;
      }

      const errorMessage = parseApiErrorPayload(
        resData,
        "Request failed. Please try again."
      );
      throw new Error(errorMessage);
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const backendError = error.response?.data;
        if (backendError) {
          const message = parseApiErrorPayload(
            backendError,
            error.message || "An error occurred."
          );
          throw new Error(message);
        }
        throw new Error(
          error.message ||
          "Unable to connect to the server. Please check your connection."
        );
      }
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // Auth endpoints
  // ---------------------------------------------------------------------------

  /** POST /access/login */
  public async login(
    email: string,
    password: string,
    user_role?: string
  ): Promise<BackendUserData> {
    const payload: Record<string, any> = { email, password };
    if (user_role) {
      payload.user_role = user_role;
    }
    return this.handleResponse<BackendUserData>(
      this.client.post(API.auth.login, payload)
    );
  }

  /** GET /access/google/login — returns {url} for OAuth redirect */
  public async getGoogleLoginUrl(): Promise<GoogleLoginResponse> {
    return this.handleResponse<GoogleLoginResponse>(
      this.client.get(API.auth.googleLoginUrl)
    );
  }

  /**
   * POST /access/google/exchange
   * Send the google_id received in the callback query-string to get a session.
   * Redirect URI registered in Google: http://localhost:3000/auth/callback
   */
  public async googleExchange(googleId: string): Promise<BackendUserData> {
    return this.handleResponse<BackendUserData>(
      this.client.post(API.auth.googleExchange, { google_id: googleId })
    );
  }

  /**
   * GET /access/base-info
   * Validates the stored bearer token and returns the current user's data.
   * Use this to check if the user is still authenticated on app load.
   */
  public async fetchBaseInfo(): Promise<BackendUserData> {
    return this.handleResponse<BackendUserData>(
      this.client.get(API.auth.baseInfo)
    );
  }

  /** POST /access/signup/otp/send */
  public async sendSignupOtp(
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<string> {
    return this.handleResponse<string>(
      this.client.post(API.auth.signupOtpSend, {
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
      })
    );
  }

  /** POST /access/signup/otp/verify */
  public async verifySignupOtp(
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string,
    otp: string | number
  ): Promise<BackendUserData> {
    const numericOtp = typeof otp === "string" ? parseInt(otp, 10) : otp;
    return this.handleResponse<BackendUserData>(
      this.client.post(API.auth.signupOtpVerify, {
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
        otp: numericOtp,
      })
    );
  }

  /** POST /access/forget-password/otp/send */
  public async sendForgotPasswordOtp(email: string): Promise<string> {
    return this.handleResponse<string>(
      this.client.post(API.auth.forgetPasswordOtpSend, { email })
    );
  }

  /** POST /access/forget-password/otp/verify */
  public async verifyForgotPasswordOtp(
    email: string,
    otp: string | number
  ): Promise<VerifyForgotPasswordResponse> {
    const numericOtp = typeof otp === "string" ? parseInt(otp, 10) : otp;
    return this.handleResponse<VerifyForgotPasswordResponse>(
      this.client.post(API.auth.forgetPasswordOtpVerify, {
        email,
        otp: numericOtp,
      })
    );
  }

  /** POST /access/forget-password/reset */
  public async resetPassword(payload: {
    email: string;
    reset_token: string;
    new_password: string;
    confirm_password: string;
  }): Promise<ResetPasswordResponse> {
    return this.handleResponse<ResetPasswordResponse>(
      this.client.post(API.auth.forgetPasswordReset, payload)
    );
  }

  /** POST /access/logout */
  public async logout(): Promise<any> {
    return this.handleResponse(this.client.post(API.auth.logout));
  }

  /** DELETE /access/user/delete */
  public async deleteUser(): Promise<any> {
    return this.handleResponse(this.client.delete(API.auth.deleteUser));
  }

  /** PATCH /access/user/update/{uuid}/ */
  public async updateUser(
    uuid: string,
    payload: {
      username: string;
      full_name: string;
      phone_number: string;
      old_password?: string;
      new_password?: string;
    }
  ): Promise<BackendUserData> {
    return this.handleResponse<BackendUserData>(
      this.client.patch(`/access/user/update/${uuid}/`, payload)
    );
  }

  // ---------------------------------------------------------------------------
  // Tool endpoints (multipart/form-data)
  // ---------------------------------------------------------------------------

  private async uploadFile(
    endpoint: string,
    file: File,
    extraFields?: Record<string, string | number>
  ): Promise<any> {
    const form = new FormData();
    form.append("file", file);
    if (extraFields) {
      Object.entries(extraFields).forEach(([k, v]) =>
        form.append(k, String(v))
      );
    }
    return this.handleResponse(
      this.client.post(endpoint, form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    );
  }

  /**
   * GET /filetools/compress-pdf
   * Fetches metadata containing compression levels and default level for PDF.
   */
  public async getPdfCompressMetadata(): Promise<CompressPdfMetadata> {
    if (!compressPdfMetaCache) {
      compressPdfMetaCache = this.handleResponse<CompressPdfMetadata>(
        this.client.get(API.tools.compressPdf)
      ).catch((err) => {
        compressPdfMetaCache = null;
        throw err;
      });
    }
    return compressPdfMetaCache;
  }

  /**
   * POST /filetools/compress-pdf
   * Compresses a PDF with the selected compression level.
   * Returns a Blob (binary response) + suggested file name on success,
   * or throws an Error with the backend error message on failure.
   */
  public async compressPdf({
    file,
    compression_level,
  }: CompressPdfParams): Promise<{ blob: Blob; fileName: string }> {
    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const form = new FormData();
    form.append("file", file);
    form.append("compression_level", compression_level);

    const headers = this.getAuthHeaders();

    const response = await fetch(`${baseURL}${API.tools.compressPdf}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      const errorMessage = await extractErrorMessage(
        response,
        "PDF compression failed. Please try again."
      );
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    const baseName = file.name.replace(/\.pdf$/i, "");
    return { blob, fileName: `${baseName}_compressed.pdf` };
  }

  /**
   * POST /filetools/excel-to-pdf
   * Uploads an Excel/CSV file, gets a Celery task_id, and polls
   * GET /filetools/excel-to-pdf/{task_id} until completion.
   * Returns a Blob + fileName on success, or throws an Error on failure.
   */
  public async excelToPdf(
    file: File,
    onProgress?: (status: string) => void
  ): Promise<{ blob: Blob; fileName: string }> {
    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      throw new Error("Only .xlsx files are supported for Excel to PDF conversion.");
    }

    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const form = new FormData();
    form.append("file", file);

    const headers = this.getAuthHeaders();

    onProgress?.("Uploading file…");

    // 1. Submit file to initiate conversion task
    const postRes = await fetch(`${baseURL}${API.tools.excelToPdf}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!postRes.ok) {
      const errorMessage = await extractErrorMessage(
        postRes,
        "Failed to start Excel to PDF conversion."
      );
      throw new Error(errorMessage);
    }

    // 2. Parse initial response to get task_id
    const postJson = await postRes.json();
    const taskId =
      postJson?.data?.task_id ||
      postJson?.task_id ||
      postJson?.data?.id ||
      postJson?.id;

    if (!taskId) {
      throw new Error("No task ID returned from server.");
    }

    onProgress?.("Converting Excel to PDF…");

    // 3. Poll GET /filetools/excel-to-pdf/{task_id} until completed
    const maxAttempts = 60; // Poll for up to ~90 seconds
    const intervalMs = 4500;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));

      const pollRes = await fetch(`${baseURL}${API.tools.excelToPdf}/${taskId}`, {
        headers,
      });

      if (!pollRes.ok) {
        const errMessage = await extractErrorMessage(
          pollRes,
          "Error during Excel conversion."
        );
        throw new Error(errMessage);
      }

      const contentType = pollRes.headers.get("content-type") || "";

      // If backend returns PDF binary directly
      if (
        contentType.includes("application/pdf") ||
        contentType.includes("application/octet-stream")
      ) {
        const blob = await pollRes.blob();
        const baseName = file.name.replace(/\.(xlsx?|csv)$/i, "");
        return { blob, fileName: `${baseName}.pdf` };
      }

      // If response is JSON, check task status
      try {
        const pollJson = await pollRes.clone().json();
        const status = (
          pollJson?.data?.status ||
          pollJson?.status ||
          pollJson?.state ||
          ""
        ).toLowerCase();

        if (status === "processing" || status === "pending" || status === "started") {
          onProgress?.("Processing spreadsheet…");
          continue;
        }

        if (status === "failed" || status === "error") {
          throw new Error(
            pollJson?.data?.error ||
            pollJson?.error ||
            pollJson?.message ||
            "Excel to PDF conversion failed."
          );
        }

        // If completed with a download_url / file_url
        const fileUrl =
          pollJson?.data?.download_url ||
          pollJson?.data?.file_url ||
          pollJson?.download_url ||
          pollJson?.file_url;

        if (fileUrl) {
          const downloadRes = await fetch(fileUrl, { headers });
          const blob = await downloadRes.blob();
          const baseName = file.name.replace(/\.(xlsx?|csv)$/i, "");
          return { blob, fileName: `${baseName}.pdf` };
        }

        // If status is success/completed and it's a blob
        if (status === "success" || status === "completed") {
          const blob = await pollRes.blob();
          const baseName = file.name.replace(/\.(xlsx?|csv)$/i, "");
          return { blob, fileName: `${baseName}.pdf` };
        }
      } catch (jsonErr: any) {
        // If not JSON, try reading as binary blob
        if (
          jsonErr?.message &&
          !jsonErr.message.includes("Unexpected token") &&
          !jsonErr.message.includes("JSON")
        ) {
          throw jsonErr;
        }
        const blob = await pollRes.blob();
        if (blob.size > 0) {
          const baseName = file.name.replace(/\.(xlsx?|csv)$/i, "");
          return { blob, fileName: `${baseName}.pdf` };
        }
      }
    }

    throw new Error("Conversion timed out. Please try again.");
  }

  /** POST /filetools/img-to-pdf â€” converts an uploaded image to PDF. */
  public async imageToPdf(file: File): Promise<{ blob: Blob; fileName: string }> {
    const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
    const form = new FormData();
    form.append("file", file);

    const response = await fetch(`${baseURL}${API.tools.imageToPdf}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: form,
    });

    if (!response.ok) {
      throw new Error(
        await extractErrorMessage(response, "Image to PDF conversion failed. Please try again.")
      );
    }

    return {
      blob: await response.blob(),
      fileName: `${file.name.replace(/\.[^.]+$/, "")}.pdf`,
    };
  }

  public jpgToPng(file: File) {
    return this.uploadFile(API.tools.jpgToPng, file);
  }

  public pngToJpg(file: File) {
    return this.uploadFile(API.tools.pngToJpg, file);
  }

  public jpgToWebp(file: File) {
    return this.uploadFile(API.tools.jpgToWebp, file);
  }

  /**
   * GET /filetools/convert-img/
   * Fetches metadata containing target image formats supported by backend.
   */
  public async getImageConvertMetadata(): Promise<ConvertImageMetadata> {
    if (!convertMetaCache) {
      convertMetaCache = this.handleResponse<ConvertImageMetadata>(
        this.client.get(API.tools.convertImage)
      ).catch((err) => {
        convertMetaCache = null;
        throw err;
      });
    }
    return convertMetaCache;
  }

  /**
   * POST /filetools/convert-img/
   * Converts an image to the given target format.
   * Returns a Blob (binary response) + suggested file name on success,
   * or throws an Error with the backend error message on failure.
   */
  public async convertImage(
    file: File,
    targetExt: string
  ): Promise<{ blob: Blob; fileName: string }> {
    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const form = new FormData();
    form.append("file", file);
    form.append("target_ext", targetExt);

    const headers = this.getAuthHeaders();

    const response = await fetch(`${baseURL}${API.tools.convertImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      const errorMessage = await extractErrorMessage(
        response,
        "Conversion failed. Please try again."
      );
      throw new Error(errorMessage);
    }

    const blob = await response.blob();

    // Derive output filename from original name + new extension
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const fileName = `${baseName}.${targetExt}`;

    return { blob, fileName };
  }

  /**
   * GET /filetools/resize-img
   * Fetches metadata containing supported units (px, percent, etc.).
   */
  public async getImageResizeMetadata(): Promise<ResizeImageMetadata> {
    if (!resizeMetaCache) {
      resizeMetaCache = this.handleResponse<ResizeImageMetadata>(
        this.client.get(API.tools.resizeImage)
      ).catch((err) => {
        resizeMetaCache = null;
        throw err;
      });
    }
    return resizeMetaCache;
  }

  /**
   * POST /filetools/resize-img
   * Resizes an image based on width, height, unit, and maintain_aspect_ratio.
   * Returns a Blob (binary response) + file name on success,
   * or throws an Error with the backend error message on failure.
   */
  public async resizeImage({
    file,
    width,
    height,
    unit,
    maintain_aspect_ratio,
  }: ResizeImageParams): Promise<{ blob: Blob; fileName: string }> {
    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const form = new FormData();
    form.append("file", file);
    form.append("width", String(width));
    form.append("height", String(height));
    form.append("unit", unit);
    form.append("maintain_aspect_ratio", String(maintain_aspect_ratio));

    const headers = this.getAuthHeaders();

    const response = await fetch(`${baseURL}${API.tools.resizeImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      const errorMessage = await extractErrorMessage(
        response,
        "Image resizing failed. Please try again."
      );
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    return { blob, fileName: file.name };
  }

  /**
   * GET /filetools/compress-img
   * Fetches metadata containing compression levels, quality range, and default level.
   */
  public async getImageCompressMetadata(): Promise<CompressImageMetadata> {
    if (!compressMetaCache) {
      compressMetaCache = this.handleResponse<CompressImageMetadata>(
        this.client.get(API.tools.compressImage)
      ).catch((err) => {
        compressMetaCache = null;
        throw err;
      });
    }
    return compressMetaCache;
  }

  /**
   * POST /filetools/compress-img
   * Compresses an image with specified compression level and quality range.
   * Returns a Blob (binary response) + suggested file name on success,
   * or throws an Error with backend error message on failure.
   */
  public async compressImage({
    file,
    compression_level,
    quality,
  }: CompressImageParams): Promise<{ blob: Blob; fileName: string }> {
    const baseURL =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const form = new FormData();
    form.append("file", file);
    if (compression_level) {
      form.append("compression_level", compression_level);
    }
    if (quality !== undefined) {
      form.append("quality", String(quality));
    }

    const headers = this.getAuthHeaders();

    const response = await fetch(`${baseURL}${API.tools.compressImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      const errorMessage = await extractErrorMessage(
        response,
        "Image compression failed. Please try again."
      );
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    return { blob, fileName: file.name };
  }
}

export const apiClient = new ApiClient();
