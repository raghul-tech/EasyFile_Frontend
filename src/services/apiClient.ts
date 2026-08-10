import axios, { AxiosInstance, AxiosResponse } from "axios";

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

// ---------------------------------------------------------------------------
// Reusable API Client Class
// ---------------------------------------------------------------------------
export class ApiClient {
  private client: AxiosInstance;

  constructor() {
    const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
    this.client = axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Attach stored bearer token to requests if present
    this.client.interceptors.request.use((config) => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("easyfile_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });
  }

  /**
   * Reusable response handler that extracts data on 'success'
   * or throws an Error containing the error message from 'data'.
   */
  private async handleResponse<T>(
    requestPromise: Promise<AxiosResponse<BaseApiResponse<T>>>
  ): Promise<T> {
    try {
      const response = await requestPromise;
      const resData = response.data;

      if (resData && resData.status === "success") {
        return resData.data;
      } else {
        const errorMessage =
          typeof resData?.data === "string"
            ? resData.data
            : (resData as any)?.message || "Request failed. Please try again.";
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const backendError = error.response?.data as BaseApiResponse<any>;
        if (backendError) {
          const message =
            typeof backendError.data === "string"
              ? backendError.data
              : (backendError as any)?.message || (backendError as any)?.detail || "An error occurred.";
          throw new Error(message);
        }
        throw new Error(error.message || "Unable to connect to the server. Please check your connection.");
      }
      throw error;
    }
  }

  /**
   * POST /access/login
   */
  public async login(email: string, password: string): Promise<BackendUserData> {
    return this.handleResponse<BackendUserData>(
      this.client.post("/access/login", { email, password })
    );
  }

  /**
   * POST /access/signup/otp/send
   */
  public async sendSignupOtp(
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<string> {
    return this.handleResponse<string>(
      this.client.post("/access/signup/otp/send", {
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
      })
    );
  }

  /**
   * POST /access/signup/otp/verify
   */
  public async verifySignupOtp(
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string,
    otp: string | number
  ): Promise<BackendUserData> {
    const numericOtp = typeof otp === "string" ? parseInt(otp, 10) : otp;
    return this.handleResponse<BackendUserData>(
      this.client.post("/access/signup/otp/verify", {
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
        otp: numericOtp,
      })
    );
  }

  /**
   * GET /access/google/login
   */
  public async getGoogleLoginUrl(): Promise<GoogleLoginResponse> {
    return this.handleResponse<GoogleLoginResponse>(
      this.client.get("/access/google/login")
    );
  }
}

export const apiClient = new ApiClient();
