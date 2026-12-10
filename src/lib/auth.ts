/**
 * Client-side session persistence.
 *
 * The access token is mirrored into a JS-readable cookie so that
 * `src/proxy.ts` can protect dashboard routes on the server without a
 * round-trip. Replace with httpOnly cookies issued by the real backend when
 * available.
 */
import type { AuthUser } from "@/types/api.types";

/**
 * Authentication state is authoritative in the backend HTTP-only cookie.
 * The frontend intentionally stores no raw session token or cached permissions.
 */
export function clearSession(): void {
  // Intentionally no-op. Session removal is performed by POST /auth/logout.
}

export function getStoredUser(): AuthUser | null {
  return null;
}

export function setStoredUser(_user: AuthUser): void {
  // Intentionally no-op. User and permissions are obtained only from /auth/me.
}

export function getToken(): string | null {
  return null;
}

export function setToken(_token: string): void {
  // Intentionally no-op. The backend sets the HTTP-only store_session cookie.
}

export function clearToken(): void {
  // Intentionally no-op. The backend clears store_session during logout.
}

export function isAuthenticated(): boolean {
  return false;
}
