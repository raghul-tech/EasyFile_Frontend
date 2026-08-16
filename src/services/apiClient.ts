import axios, { AxiosInstance, AxiosResponse } from "axios";
import API from "./api";

// ---------------------------------------------------------------------------
// Unified API Response Schema
// ---------------------------------------------------------------------------
export interface BaseApiResponse<T = any> {
  status: "success" | "error" | string;
  data: T;
  action_code?: string;
}

// User data payload returned on successful login/signup verification
export interface BackendUserData {
  id: number;
  uuid: string;
  token: string;
  email: string;
  full_name: string;
  username: string;
  user_role?: string;
}

export interface GoogleLoginResponse {
  url: string;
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
        const token = localStorage.getItem("easyfile_token");
        if (token) {
          config.headers.Authorization = `Token ${token}`;
        }
      }
      return config;
    });
  }

  /**
   * Reusable response handler.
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

      const errorMessage =
        typeof resData?.data === "string"
          ? resData.data
          : (resData as any)?.message || "Request failed. Please try again.";
      throw new Error(errorMessage);
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const backendError = error.response?.data as BaseApiResponse<any>;
        if (backendError) {
          const message =
            typeof backendError.data === "string"
              ? backendError.data
              : (backendError as any)?.message ||
              (backendError as any)?.detail ||
              "An error occurred.";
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
    password: string
  ): Promise<BackendUserData> {
    return this.handleResponse<BackendUserData>(
      this.client.post(API.auth.login, { email, password })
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

  /** POST /access/logout */
  public async logout(): Promise<any> {
    return this.handleResponse(this.client.post(API.auth.logout));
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

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("easyfile_token")
        : null;

    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Token ${token}`;

    const response = await fetch(`${baseURL}${API.tools.compressPdf}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      let errorMessage = "PDF compression failed. Please try again.";
      try {
        const errJson = await response.json();
        if (errJson?.error && typeof errJson.error === "string") {
          errorMessage = errJson.error;
        } else if (errJson?.data?.error && typeof errJson.data.error === "string") {
          errorMessage = errJson.data.error;
        } else if (typeof errJson?.data === "string") {
          errorMessage = errJson.data;
        } else {
          const messages: string[] = [];
          const obj = errJson?.data && typeof errJson.data === "object" ? errJson.data : errJson;
          for (const [key, val] of Object.entries(obj)) {
            if (Array.isArray(val)) {
              messages.push(...val.map((v) => String(v)));
            } else if (typeof val === "string" && key !== "status") {
              messages.push(val);
            }
          }
          if (messages.length > 0) errorMessage = messages.join(" ");
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    const baseName = file.name.replace(/\.pdf$/i, "");
    return { blob, fileName: `${baseName}_compressed.pdf` };
  }

  public excelToPdf(file: File) {
    return this.uploadFile(API.tools.excelToPdf, file);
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

    // Get token if logged in
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("easyfile_token")
        : null;

    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Token ${token}`;

    const response = await fetch(`${baseURL}${API.tools.convertImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      let errorMessage = "Conversion failed. Please try again.";
      try {
        const errJson = await response.json();
        if (errJson?.error && typeof errJson.error === "string") {
          errorMessage = errJson.error;
        } else if (errJson?.data?.error && typeof errJson.data.error === "string") {
          errorMessage = errJson.data.error;
        } else if (typeof errJson?.data === "string") {
          errorMessage = errJson.data;
        } else {
          const messages: string[] = [];
          const obj = errJson?.data && typeof errJson.data === "object" ? errJson.data : errJson;
          for (const [key, val] of Object.entries(obj)) {
            if (Array.isArray(val)) {
              messages.push(...val.map((v) => String(v)));
            } else if (typeof val === "string" && key !== "status") {
              messages.push(val);
            }
          }
          if (messages.length > 0) errorMessage = messages.join(" ");
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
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

    // Get token if logged in
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("easyfile_token")
        : null;

    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Token ${token}`;

    const response = await fetch(`${baseURL}${API.tools.resizeImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      let errorMessage = "Image resizing failed. Please try again.";
      try {
        const errJson = await response.json();
        if (errJson?.error && typeof errJson.error === "string") {
          errorMessage = errJson.error;
        } else if (errJson?.data?.error && typeof errJson.data.error === "string") {
          errorMessage = errJson.data.error;
        } else if (typeof errJson?.data === "string") {
          errorMessage = errJson.data;
        } else {
          const messages: string[] = [];
          const obj = errJson?.data && typeof errJson.data === "object" ? errJson.data : errJson;
          for (const [key, val] of Object.entries(obj)) {
            if (Array.isArray(val)) {
              messages.push(...val.map((v) => String(v)));
            } else if (typeof val === "string" && key !== "status") {
              messages.push(val);
            }
          }
          if (messages.length > 0) errorMessage = messages.join(" ");
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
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

    // Get token if logged in
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("easyfile_token")
        : null;

    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Token ${token}`;

    const response = await fetch(`${baseURL}${API.tools.compressImage}`, {
      method: "POST",
      headers,
      body: form,
    });

    if (!response.ok) {
      let errorMessage = "Image compression failed. Please try again.";
      try {
        const errJson = await response.json();
        if (errJson?.error && typeof errJson.error === "string") {
          errorMessage = errJson.error;
        } else if (errJson?.data?.error && typeof errJson.data.error === "string") {
          errorMessage = errJson.data.error;
        } else if (typeof errJson?.data === "string") {
          errorMessage = errJson.data;
        } else {
          const messages: string[] = [];
          const obj = errJson?.data && typeof errJson.data === "object" ? errJson.data : errJson;
          for (const [key, val] of Object.entries(obj)) {
            if (Array.isArray(val)) {
              messages.push(...val.map((v) => String(v)));
            } else if (typeof val === "string" && key !== "status") {
              messages.push(val);
            }
          }
          if (messages.length > 0) errorMessage = messages.join(" ");
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    return { blob, fileName: file.name };
  }
}

export const apiClient = new ApiClient();
