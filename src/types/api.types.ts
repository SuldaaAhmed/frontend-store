import type { PaginationMeta } from "./pagination.types";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Standard envelope returned by single-resource endpoints. */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

/** Standard envelope returned by list endpoints. */
export interface ApiListResponse<T = unknown> {
  success: boolean;
  data: T[];
  meta?: PaginationMeta;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage?: boolean;
    hasPrevPage?: boolean;
  };
  message?: string;
}

/** Standard envelope returned by mutations that produce no body. */
export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface ApiErrorBody {
  success?: false;
  message?: string;
  error?: string;
  code?: string;
  status?: number;
  details?: Record<string, string[]>;
}

export interface RequestOptions {
  /** Query parameters; `undefined`/`null`/empty values are dropped. */
  params?: object;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

const DEFAULT_MESSAGES: Record<number, string> = {
  0: "Unable to reach the server. Please check your connection.",
  400: "The request was invalid.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource was not found.",
  409: "The request conflicts with existing data.",
  422: "Some of the submitted values are invalid.",
  500: "An unexpected server error occurred.",
  503: "The service is temporarily unavailable.",
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static fromResponse(status: number, body: unknown): ApiError {
    const payload = (body ?? {}) as ApiErrorBody;
    const message =
      payload.message ||
      payload.error ||
      DEFAULT_MESSAGES[status] ||
      "Something went wrong. Please try again.";
    const code = payload.code || (status === 0 ? "NETWORK_ERROR" : `HTTP_${status}`);
    return new ApiError(status, code, message, payload.details);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }
}

/** Extracts a human-readable message from any thrown value. */
export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message || fallback;
  if (typeof error === "string") return error;
  return fallback;
}

/** Extracts per-field validation messages (if any) from a thrown value. */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (error instanceof ApiError && error.details) {
    const out: Record<string, string> = {};
    for (const [field, messages] of Object.entries(error.details)) {
      if (messages?.length) out[field] = messages[0];
    }
    return out;
  }
  return {};
}

/* ------------------------------------------------------------------ */
/* Auth payloads (shared by the auth feature and the auth provider)    */
/* ------------------------------------------------------------------ */

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface AuthRole {
  id: string;
  name: string;
}

export type AuthUserStatus = "ACTIVE" | "INACTIVE";
export type UserStatus = "active" | "inactive" | "suspended";

export interface AuthUser {
  id: string;
  name: string | null;
  username?: string | null;
  email: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  roleId: string | null;
  role: AuthRole | null;
  roleName?: string | null;
  permissions: string[];
  status: AuthUserStatus;
}

export interface LoginResponse {
  success: true;
  message: string;
  user: AuthUser;
}

export interface SessionMeResponse {
  success: true;
  message: string;
  user: AuthUser;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
