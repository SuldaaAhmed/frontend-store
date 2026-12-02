import type { AuthUser, ChangePasswordRequest, LoginRequest, LoginResponse } from "@/types/api.types";

export type { AuthUser, ChangePasswordRequest, LoginRequest, LoginResponse };

/** Shape of the login form before validation. */
export interface LoginFormData {
  email: string;
  password: string;
  remember: boolean;
}

export interface UpdateProfileInput {
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

/** Demo credentials surfaced on the sign-in page when using the bundled mock API. */
export const DEMO_CREDENTIALS = {
  email: "admin@stockflow.io",
  password: "admin123",
} as const;
