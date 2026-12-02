"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { LOGIN_PATH } from "@/lib/navigation";
import { useAuth } from "@/providers/auth-provider";
import { PageLoader } from "@/components/shared/page-loader";

/**
 * Blocks rendering of protected content until the session is resolved and
 * redirects unauthenticated visitors to the login page.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(LOGIN_PATH);
    }
  }, [status, router]);

  if (status === "loading") return <PageLoader label="Checking your session…" />;
  if (status === "unauthenticated") return <PageLoader label="Redirecting to sign in…" />;
  return <>{children}</>;
}
