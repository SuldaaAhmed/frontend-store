import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";

const pending = new Map<string, Promise<unknown>>();

// Share the request even while the browser is computing the fingerprint.
export function postStock<T>(path: string, input: object) {
  const payload = JSON.stringify([path, input]);
  const existing = pending.get(payload);
  if (existing) return existing as Promise<ApiResponse<T>>;
  const request = submit<T>(path, input, payload).finally(() => pending.delete(payload));
  pending.set(payload, request);
  return request;
}

// Retain only a fingerprint and request ID across reloads, never customer input or session tokens.
async function submit<T>(path: string, input: object, payload: string) {
  const bytes = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const key = "stockflow:pending:" + Array.from(new Uint8Array(digest)).join("-");
  const id = sessionStorage.getItem(key) ?? crypto.randomUUID();
  sessionStorage.setItem(key, id);
  const result = await apiClient.post<ApiResponse<T>>(path, input, { headers: { "Idempotency-Key": id } });
  if (result?.success && sessionStorage.getItem(key) === id) sessionStorage.removeItem(key);
  return result;
}
