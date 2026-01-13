// Enhanced HTTP client with strong typing and error handling
import type { ApiResponse } from "@/types/common";
// Note: mock data imports removed to prevent runtime fallbacks

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Enhanced error class for API errors
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Network error detection
const isNetworkError = (error: any): boolean => {
  if (!error) return false;

  // Check for common network error patterns
  const networkErrorPatterns = [
    "fetch",
    "network",
    "connection",
    "timeout",
    "refused",
    "unreachable",
    "dns",
    "enotfound",
    "econnrefused",
    "econnreset",
    "etimedout",
    "ehostunreach",
  ];

  const errorMessage = error.message?.toLowerCase() || "";
  const errorName = error.name?.toLowerCase() || "";
  const errorCode = error.code?.toLowerCase() || "";

  return networkErrorPatterns.some(
    (pattern) =>
      errorMessage.includes(pattern) ||
      errorName.includes(pattern) ||
      errorCode.includes(pattern)
  );
};

// Mock fallback removed

// HTTP Client configuration
interface HttpClientConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

class HttpClient {
  private config: HttpClientConfig;
  private defaultHeaders: HeadersInit;

  constructor(config: HttpClientConfig) {
    this.config = {
      timeout: 10000,
      retries: 3,
      ...config,
    };
    this.defaultHeaders = {
      "Content-Type": "application/json",
    };
  }

  // Set authentication token
  setAuthToken(token: string | null) {
    if (token) {
      this.defaultHeaders = {
        ...this.defaultHeaders,
        Authorization: `Bearer ${token}`,
      };
    } else {
      const { Authorization: _, ...headers } = this.defaultHeaders as Record<
        string,
        string
      >;
      this.defaultHeaders = headers;
    }
  }

  // Generic request method with retry logic
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    const url = `${this.config.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
    };

    try {
      // Add timeout support
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        this.config.timeout
      );

      let response;
      try {
        response = await fetch(url, {
          ...config,
          signal: controller.signal,
        });
      } catch (fetchError: any) {
        clearTimeout(timeoutId);

        // Handle abort/timeout
        if (fetchError.name === "AbortError") {
          throw new ApiError(
            "Request timeout - please check your connection",
            408,
            "TIMEOUT"
          );
        }

        // Handle network errors with better messaging
        throw new ApiError(
          "Network error - please check your internet connection and try again",
          0,
          "NETWORK_ERROR"
        );
      }

      clearTimeout(timeoutId);

      // Handle non-2xx responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        // Server errors (5xx): propagate without mock fallback
        if (response.status >= 500) {
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("app:error", {
                detail: {
                  message:
                    errorData?.error?.message ||
                    `Server error (${response.status})`,
                },
              })
            );
          }
          throw new ApiError(
            errorData.error?.message ||
              `HTTP ${response.status}: ${response.statusText}`,
            response.status,
            errorData.error?.code,
            errorData.error?.details
          );
        }

        // Handle specific error cases
        switch (response.status) {
          case HTTP_STATUS.UNAUTHORIZED:
            // Token might be expired, clear it
            if (typeof window !== "undefined") {
              localStorage.removeItem("auth_token");
              localStorage.removeItem("refresh_token");
              // Clear role cookie as well
              document.cookie = "user_role=; Max-Age=0; path=/";
              document.cookie = "auth_token=; Max-Age=0; path=/";
              // Redirect to login
              if (!window.location.pathname.startsWith("/auth")) {
                window.location.href = "/auth/login";
              }
            }
            throw new ApiError(
              "Authentication required",
              response.status,
              "UNAUTHORIZED"
            );
          case HTTP_STATUS.FORBIDDEN:
            if (typeof window !== "undefined") {
              if (!window.location.pathname.startsWith("/403")) {
                window.location.href = "/403";
              }
            }
            throw new ApiError("Access denied", response.status, "FORBIDDEN");
          case HTTP_STATUS.NOT_FOUND:
            throw new ApiError(
              "Resource not found",
              response.status,
              "NOT_FOUND"
            );
          case HTTP_STATUS.CONFLICT:
            throw new ApiError(
              "Resource already exists",
              response.status,
              "CONFLICT"
            );
          default:
            throw new ApiError(
              errorData.error?.message ||
                `HTTP ${response.status}: ${response.statusText}`,
              response.status,
              errorData.error?.code,
              errorData.error?.details
            );
        }
      }

      // Handle empty responses (204 No Content)
      if (response.status === HTTP_STATUS.NO_CONTENT) {
        return {
          success: true,
          data: null as T,
          message: "Operation completed successfully",
        };
      }

      const data = await response.json();
      return data;
    } catch (error) {
      // If it's already an ApiError, just throw it
      if (error instanceof ApiError) {
        throw error;
      }

      // Network error: propagate (no mock fallback)
      if (isNetworkError(error)) {
        throw new ApiError(
          "Network error - please check your internet connection",
          0,
          "NETWORK_ERROR"
        );
      }

      // Retry logic for non-network errors
      if (retryCount < this.config.retries! && error instanceof TypeError) {
        console.warn(
          `Request failed, retrying... (${retryCount + 1}/${this.config.retries})`
        );
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (retryCount + 1))
        );
        return this.request<T>(endpoint, options, retryCount + 1);
      }

      // Fetch errors: propagate
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw error;
      }

      // Timeout: propagate
      if (error instanceof Error && error.name === "AbortError") {
        throw error;
      }

      throw error;
    }
  }

  // HTTP Methods with strong typing
  async get<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "GET", ...options });
  }

  async post<TReq = any, TRes = TReq>(
    endpoint: string,
    data?: TReq,
    options?: RequestInit
  ): Promise<ApiResponse<TRes>> {
    return this.request<TRes>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
  }

  async put<TReq = any, TRes = TReq>(
    endpoint: string,
    data?: TReq,
    options?: RequestInit
  ): Promise<ApiResponse<TRes>> {
    return this.request<TRes>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
  }

  async patch<TReq = any, TRes = TReq>(
    endpoint: string,
    data?: TReq,
    options?: RequestInit
  ): Promise<ApiResponse<TRes>> {
    return this.request<TRes>(endpoint, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });
  }

  async delete<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "DELETE", ...options });
  }

  // Upload file method
  async upload<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, any>
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append("file", file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const { "Content-Type": _, ...headersWithoutContentType } = this
      .defaultHeaders as Record<string, string>;

    return this.request<T>(endpoint, {
      method: "POST",
      body: formData,
      headers: headersWithoutContentType,
    });
  }
}

export default HttpClient;
