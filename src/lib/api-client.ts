import { API_BASE_URL, UNAUTHORIZED_EVENT } from "@/lib/constants";
import { isBrowser } from "@/lib/utils";
import { ApiError, type ApiListResponse, type HttpMethod, type RequestOptions } from "@/types/api.types";
import type { PaginatedResponse } from "@/types/pagination.types";

export function buildQueryString(params?: object | URLSearchParams | null): string {
  if (!params) return "";
  const search = new URLSearchParams();
  const entries =
    params instanceof URLSearchParams
      ? Array.from(params.entries())
      : Object.entries(params as Record<string, unknown>);

  for (const [key, value] of entries) {
    if (value === undefined || value === null || value === "") continue;
    if (typeof value === "object" && !Array.isArray(value)) continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      search.set(key, value.map((v) => String(v)).join(","));
      continue;
    }
    search.set(key, typeof value === "boolean" ? String(value) : String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function normalizePath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

export class ApiClient {
  constructor(private readonly baseUrl: string = API_BASE_URL) {}

  buildUrl(path: string, params?: RequestOptions["params"]): string {
    return `${this.baseUrl}${normalizePath(path)}${buildQueryString(params)}`;
  }

  async request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    };

    let response: Response;
    try {
      response = await fetch(this.buildUrl(path, options.params), {
        method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: options.signal,
        cache: "no-store",
        credentials: "include",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new ApiError(0, "NETWORK_ERROR", "Unable to reach the server. Please check your connection.");
    }

    const text = await response.text();
    const payload = text ? safeParse(text) : null;

    if (!response.ok) {
      const apiError = ApiError.fromResponse(response.status, payload);
      if (response.status === 401 && isBrowser()) {
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      }
      throw apiError;
    }

    return payload as T;
  }

  get<T>(path: string, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("POST", path, { ...options, body });
  }

  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("PUT", path, { ...options, body });
  }

  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  delete<T>(path: string, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("DELETE", path, options);
  }

  /** Downloads a binary resource (PDF/CSV exports). */
  async download(path: string, options?: Omit<RequestOptions, "body">): Promise<Blob> {
    const response = await fetch(this.buildUrl(path, options?.params), {
      method: "GET",
      headers: {
        Accept: "*/*",
        ...(options?.headers ?? {}),
      },
      cache: "no-store",
      credentials: "include",
      signal: options?.signal,
    });
    if (!response.ok) {
      throw ApiError.fromResponse(response.status, null);
    }
    return response.blob();
  }
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export const apiClient = new ApiClient();

/** Unwraps a single-resource envelope: `{ success, data }` → `data`. */
export function unwrap<T>(response: { data: T }): T {
  return response.data;
}

/** Normalises a list envelope into `{ data, meta }`. */
export function toPaginated<T>(
  response: ApiListResponse<T>,
): PaginatedResponse<T> {
  const pagination = response.meta ?? response.pagination;

  if (!pagination) {
    throw new Error(
      "Invalid API list response: pagination metadata is missing.",
    );
  }

  const page = pagination.page;
  const totalPages = pagination.totalPages;

  return {
    data: Array.isArray(response.data) ? response.data : [],
    meta: {
      page,
      limit: pagination.limit,
      total: pagination.total,
      totalPages,
      hasNextPage: pagination.hasNextPage ?? page < totalPages,
      hasPrevPage: pagination.hasPrevPage ?? page > 1,
    },
  };
}