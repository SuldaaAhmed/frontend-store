"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DASHBOARD_HOME, LOGIN_PATH } from "@/lib/navigation";
import { useAuth } from "@/providers/auth-provider";
import type { LoginRequest } from "@/types/api.types";

export { useAuth } from "@/providers/auth-provider";

/**
 * Resolves the post-login destination from the browser URL: an in-app `?redirect=` when present
 * (open-redirect safe — must be a relative path that is not the login page), otherwise the
 * dashboard home. Read lazily at sign-in time so the login page stays prerenderable
 * (no `useSearchParams` → no Suspense bailout).
 */
export function getRedirectTarget(): string {
  if (typeof window === "undefined") return DASHBOARD_HOME;
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (redirect && redirect.startsWith("/") && !redirect.startsWith("//") && !redirect.startsWith(LOGIN_PATH)) {
    return redirect;
  }
  return DASHBOARD_HOME;
}

/** Signs the user in and navigates to the redirect target. */
export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => login(credentials),
    onSuccess: (user) => {
      toast.success(`Welcome back, ${(user.name?.trim().split(" ")[0] || "there")}!`);
      const target = getRedirectTarget();
      router.replace(target === DASHBOARD_HOME && user.permissions.includes("pod.read") && !user.permissions.includes("dashboard.read") ? "/deliveries/invoices" : target);
      router.refresh();
    },
  });
}

/** Signs the user out and returns to the login page. */
export function useLogout() {
  const { logout } = useAuth();
  const router = useRouter();
  return useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      router.replace(LOGIN_PATH);
      router.refresh();
    },
  });
}
