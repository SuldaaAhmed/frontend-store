"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { isNavItemActive, LOGIN_PATH, NAV_ITEMS } from "@/lib/navigation";
import { useAuth } from "@/providers/auth-provider";
import { PermissionGate } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { PageLoader } from "@/components/shared/page-loader";

/**
 * Blocks rendering of protected content until the session is resolved and
 * redirects unauthenticated visitors to the login page.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(LOGIN_PATH);
    }
  }, [status, router]);

  if (status === "loading") return <PageLoader label="Checking your session…" />;
  if (status === "unauthenticated") return <PageLoader label="Redirecting to sign in…" />;
  const pagePermissions = {
    "/users/new": PERMISSIONS.USER_CREATE,
    "/roles/new": PERMISSIONS.ROLE_CREATE,
    "/inventory/history": PERMISSIONS.INVENTORY_UPDATE,
    "/deliveries/delivery-staff": PERMISSIONS.DELIVERY_STAFF_VIEW,
    "/products/new": PERMISSIONS.PRODUCT_CREATE,
    "/categories/new": PERMISSIONS.CATEGORY_CREATE,
    "/customers/new": PERMISSIONS.CUSTOMER_CREATE,
    "/adjustments/new": PERMISSIONS.ADJUSTMENT_CREATE,
    "/damaged-products/new": PERMISSIONS.DAMAGED_PRODUCT_CREATE,
    "/reservations/new": PERMISSIONS.RESERVATION_CREATE,
    "/stock-in/new": PERMISSIONS.STOCK_IN_CREATE,
    "/stock-out/new": PERMISSIONS.STOCK_OUT_CREATE,
    "/verification/new": PERMISSIONS.VERIFICATION_CREATE,
  } as const;
  const editPermissions = {
    users: PERMISSIONS.USER_UPDATE,
    roles: PERMISSIONS.ROLE_UPDATE,
    products: PERMISSIONS.PRODUCT_UPDATE,
    categories: PERMISSIONS.CATEGORY_UPDATE,
    customers: PERMISSIONS.CUSTOMER_UPDATE,
    "stock-in": PERMISSIONS.STOCK_IN_UPDATE,
    "stock-out": PERMISSIONS.STOCK_OUT_UPDATE,
  } as const;
  const [, module] = pathname.split("/");
  const permission = pathname.startsWith("/deliveries/invoices") ? PERMISSIONS.POD_VIEW
    : pathname.startsWith("/deliveries/invoice-officers") ? PERMISSIONS.POD_MANAGE
    : pathname === "/settings/profile"
    ? undefined
    : pagePermissions[pathname as keyof typeof pagePermissions] ??
      (pathname.endsWith("/edit") ? editPermissions[module as keyof typeof editPermissions] : undefined) ??
      NAV_ITEMS.find((item) => isNavItemActive(pathname, item.url))?.permission;
  return permission ? <PermissionGate permission={permission}>{children}</PermissionGate> : <>{children}</>;
}
