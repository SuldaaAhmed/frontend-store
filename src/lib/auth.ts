/**
 * Client-side session persistence.
 *
 * The access token is mirrored into a JS-readable cookie so that
 * `src/proxy.ts` can protect dashboard routes on the server without a
 * round-trip. Replace with httpOnly cookies issued by the real backend when
 * available.
 */
import {
  AUTH_TOKEN_COOKIE,
  AUTH_TOKEN_MAX_AGE,
  AUTH_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
} from "@/lib/constants";
import { isBrowser, safeJsonParse } from "@/lib/utils";
import type { AuthUser } from "@/types/api.types";

function readCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ?? readCookie(AUTH_TOKEN_COOKIE);
  } catch {
    return readCookie(AUTH_TOKEN_COOKIE);
  }
}

export function setToken(token: string): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    /* storage unavailable (private mode) — cookie still works */
  }
  document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=${AUTH_TOKEN_MAX_AGE}; SameSite=Lax`;
}

export function clearToken(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    /* noop */
  }
  document.cookie = `${AUTH_TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function getStoredUser(): AuthUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    const parsed = safeJsonParse<AuthUser | null>(raw, null);
    return parsed && typeof parsed === "object" && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* noop */
  }
}

export function clearStoredUser(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  } catch {
    /* noop */
  }
}

export function isAuthenticated(): boolean {
  return Boolean(getToken());
}

export function clearSession(): void {
  clearToken();
  clearStoredUser();
}
