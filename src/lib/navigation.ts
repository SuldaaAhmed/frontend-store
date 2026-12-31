import {
  BadgeCheck,
  AlertTriangle,
  Bell,
  BookOpenText,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  FileBarChart,
  History,
  KeyRound,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Tags,
  Truck,
  UserCog,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  UsersRound,
} from "lucide-react";

import { PERMISSIONS, type Permission } from "@/lib/permissions";
import type { BreadcrumbItem, NavGroup, NavItem, QuickLink } from "@/types/navigation.types";
import { humanize } from "@/lib/utils";

export const DASHBOARD_HOME = "/dashboard";
export const LOGIN_PATH = "/login";

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW },
      { title: "Notifications", url: "/notifications", icon: Bell, permission: PERMISSIONS.NOTIFICATION_VIEW, badge: "notifications" },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      { title: "Products", url: "/products", icon: Package, permission: PERMISSIONS.PRODUCT_VIEW },
      { title: "Categories", url: "/categories", icon: Tags, permission: PERMISSIONS.CATEGORY_VIEW },
      { title: "Customers", url: "/customers", icon: UsersRound, permission: PERMISSIONS.CUSTOMER_VIEW },
      { title: "Sales", url: "/sales", icon: BadgeCheck, permission: PERMISSIONS.SALES_VIEW },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    items: [
      { title: "Inventory", url: "/inventory", icon: Boxes, permission: PERMISSIONS.INVENTORY_VIEW, description: "Stock levels, low & out of stock" },
      { title: "Stock In", url: "/stock-in", icon: ArrowDownToLine, permission: PERMISSIONS.STOCK_IN_VIEW },
      { title: "Stock Out", url: "/stock-out", icon: ArrowUpFromLine, permission: PERMISSIONS.STOCK_OUT_VIEW },
      { title: "My Invoices", url: "/deliveries/invoices", icon: FileBarChart, permission: PERMISSIONS.POD_VIEW },
      { title: "Invoice Officers", url: "/deliveries/invoice-officers", icon: Users, permission: PERMISSIONS.POD_MANAGE },
      { title: "Deliveries", url: "/deliveries", icon: Truck, permission: PERMISSIONS.DELIVERY_VIEW },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      { title: "Verification", url: "/verification", icon: ClipboardCheck, permission: PERMISSIONS.VERIFICATION_VIEW },
      { title: "Reservations", url: "/reservations", icon: CalendarClock, permission: PERMISSIONS.RESERVATION_VIEW },
      { title: "Adjustments", url: "/adjustments", icon: SlidersHorizontal, permission: PERMISSIONS.ADJUSTMENT_VIEW },
      { title: "Damaged Products", url: "/damaged-products", icon: AlertTriangle, permission: PERMISSIONS.DAMAGED_PRODUCT_VIEW },
    ],
  },
  {
    id: "insights",
    label: "Control",
    items: [
      { title: "Reports", url: "/reports", icon: FileBarChart, permission: PERMISSIONS.REPORT_VIEW },
      { title: "Sales Report", url: "/reports/sales", icon: FileBarChart, permission: PERMISSIONS.REPORT_VIEW },
      { title: "Activity Logs", url: "/activity-logs", icon: History, permission: PERMISSIONS.ACTIVITY_LOG_VIEW },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      { title: "Users", url: "/users", icon: UserCog, permission: PERMISSIONS.USER_VIEW },
      { title: "Roles", url: "/roles", icon: ShieldCheck, permission: PERMISSIONS.ROLE_VIEW },
      { title: "Permissions", url: "/permissions", icon: KeyRound, permission: PERMISSIONS.PERMISSION_VIEW },
      { title: "Settings", url: "/settings", icon: Settings, permission: PERMISSIONS.SETTING_VIEW },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Sub-pages that should be reachable from the command palette. */
export const QUICK_LINKS: QuickLink[] = [
  { title: "Low Stock", url: "/inventory/low-stock", icon: Boxes, permission: PERMISSIONS.INVENTORY_VIEW, description: "Products at or below their minimum level", keywords: ["inventory", "reorder"] },
  { title: "Out of Stock", url: "/inventory/out-of-stock", icon: Boxes, permission: PERMISSIONS.INVENTORY_VIEW, description: "Products with zero quantity", keywords: ["inventory", "empty"] },
  { title: "Inventory History", url: "/inventory/history", icon: History, permission: PERMISSIONS.INVENTORY_UPDATE, description: "All stock movements", keywords: ["movements", "log"] },
  { title: "Delivery Staff", url: "/deliveries/delivery-staff", icon: Users, permission: PERMISSIONS.DELIVERY_STAFF_VIEW, description: "Manage delivery personnel", keywords: ["riders", "drivers"] },
  { title: "Profile", url: "/settings/profile", icon: UserCog, permission: PERMISSIONS.SETTING_VIEW, description: "Your profile & password", keywords: ["account", "password"] },
  { title: "Notification Settings", url: "/settings/notifications", icon: Bell, permission: PERMISSIONS.SETTING_VIEW, description: "Alert preferences", keywords: ["alerts", "preferences"] },
  { title: "Bookkeeping Guide", url: "/reports/inventory", icon: BookOpenText, permission: PERMISSIONS.REPORT_VIEW, description: "Inventory valuation report", keywords: ["report", "valuation"] },
];

/* Breadcrumbs ------------------------------------------------------------ */

const STATIC_LABELS: Record<string, string> = {
  new: "New",
  edit: "Edit",
  history: "History",
  permissions: "Permissions",
  profile: "Profile",
  notifications: "Notification Settings",
  "delivery-staff": "Delivery Staff",
  "low-stock": "Low Stock",
  "out-of-stock": "Out of Stock",
  dashboard: "Dashboard",
  login: "Sign in",
};

const REPORT_LABELS: Record<string, string> = {
  inventory: "Inventory",
  "stock-in": "Stock In",
  "stock-out": "Stock Out",
  deliveries: "Deliveries",
  verification: "Verification",
  adjustments: "Adjustments",
  "damaged-products": "Damaged Products",
};

function labelForSegment(segment: string, parent?: string): string {
  if (parent === "reports" && REPORT_LABELS[segment]) return REPORT_LABELS[segment];
  if (STATIC_LABELS[segment]) return STATIC_LABELS[segment];
  if (/^[a-z0-9_]+$/i.test(segment) && segment.length >= 12 && /\d/.test(segment)) return "Details";
  return humanize(segment);
}

/** Resolves a pathname into breadcrumbs using the navigation config. */
export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: BreadcrumbItem[] = [];

  let href = "";
  segments.forEach((segment, index) => {
    href += `/${segment}`;
    const parent = segments[index - 1];
    const navItem = NAV_ITEMS.find((item) => item.url === href);
    const isLast = index === segments.length - 1;
    const label = navItem?.title ?? labelForSegment(segment, parent);
    const looksLikeId = !navItem && index > 0 && /^[a-z0-9_-]{8,}$/i.test(segment) && /\d/.test(segment);
    crumbs.push({
      label: looksLikeId ? `#${segment.slice(0, 8)}` : label,
      href: isLast ? undefined : href,
      current: isLast,
    });
  });

  return crumbs;
}

export function isNavItemActive(pathname: string, url: string): boolean {
  if (pathname === url) return true;
  if (url === "/reports" && pathname === "/reports/sales") return false;
  // `/inventory` should stay active for `/inventory/low-stock`
  return pathname.startsWith(`${url}/`);
}

/** Visibility helpers ---------------------------------------------------- */

export function canAccess(permission: Permission | Permission[] | undefined, check: (p: Permission | Permission[]) => boolean): boolean {
  if (!permission) return true;
  return check(permission);
}
