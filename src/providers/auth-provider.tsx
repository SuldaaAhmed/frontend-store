"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";

import { UNAUTHORIZED_EVENT } from "@/lib/constants";
import {
  clearSession,
  getStoredUser,
  getToken,
  isAuthenticated,
  setStoredUser,
  setToken,
} from "@/lib/auth";
import { hasAllPermissions, hasPermission } from "@/lib/permissions";
import type { Permission } from "@/lib/permissions";
import { authService } from "@/services/auth.service";
import { ApiError, type AuthUser, type LoginRequest, type LoginResponse } from "@/types/api.types";
import type { UpdateProfileInput } from "@/features/auth/types/auth.types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: string[];
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
  hasPermission: (permission: Permission | Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = React.useState<AuthUser | null>(() => getStoredUser());
  const [status, setStatus] = React.useState<AuthStatus>(() =>
    isAuthenticated() ? "loading" : "unauthenticated",
  );

  const clear = React.useCallback(() => {
    clearSession();
    setUser(null);
    setStatus("unauthenticated");
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = React.useCallback(async () => {
    if (!isAuthenticated()) {
      setUser(null);
      setStatus("unauthenticated");
      return;
    }
    try {
      const me = await authService.me();
      setStoredUser(me);
      setUser(me);
      setStatus("authenticated");
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorized) {
        clear();
        return;
      }
      // Network / server issue: keep the cached session and let the UI retry later.
      setStatus("authenticated");
    }
  }, [clear]);

  React.useEffect(() => {
    // Defer one tick so the initial render is not followed by a synchronous state cascade.
    const id = window.setTimeout(() => void refreshUser(), 0);
    return () => window.clearTimeout(id);
  }, [refreshUser]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onUnauthorized = () => clear();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [clear]);

  const login = React.useCallback(async (credentials: LoginRequest) => {
    const response: LoginResponse = await authService.login(credentials);
    setToken(response.token);
    setStoredUser(response.user);
    setUser(response.user);
    setStatus("authenticated");
    return response.user;
  }, []);

  const logout = React.useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* best-effort */
    }
    clear();
  }, [clear]);

  const updateUser = React.useCallback((next: AuthUser) => {
    setStoredUser(next);
    setUser(next);
  }, []);

  const checkPermission = React.useCallback(
    (permission: Permission | Permission[]) => hasPermission(user?.permissions, permission),
    [user],
  );

  const checkAllPermissions = React.useCallback(
    (permissions: Permission[]) => hasAllPermissions(user?.permissions, permissions),
    [user],
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated" && Boolean(user),
      isLoading: status === "loading",
      permissions: user?.permissions ?? [],
      login,
      logout,
      refreshUser,
      updateUser,
      hasPermission: checkPermission,
      hasAllPermissions: checkAllPermissions,
    }),
    [user, status, login, logout, refreshUser, updateUser, checkPermission, checkAllPermissions],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

/** Reads the raw token (useful for download links that need Authorization). */
export function useAuthToken(): string | null {
  return getToken();
}

export type { UpdateProfileInput };
