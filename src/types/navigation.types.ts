import type { LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/permissions";

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  /** Any of these permissions grants access. */
  permission?: Permission | Permission[];
  /** Optional badge type resolved at runtime (e.g. unread notifications). */
  badge?: "notifications";
  description?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  /** When true the item is rendered as the current page (no link). */
  current?: boolean;
}

export interface QuickLink {
  title: string;
  url: string;
  icon: LucideIcon;
  description?: string;
  permission?: Permission | Permission[];
  keywords?: string[];
}
