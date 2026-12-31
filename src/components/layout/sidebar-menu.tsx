"use client";

import * as React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { isNavItemActive } from "@/lib/navigation";
import type { NavItem } from "@/types/navigation.types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export interface SidebarMenuButtonProps extends React.ComponentProps<"button"> {
  icon?: LucideIcon;
  label?: React.ReactNode;
  collapsed?: boolean;
  isActive?: boolean;
  tooltipSide?: "right" | "top" | "bottom" | "left";
}

const baseButtonClass =
  "group/menu-button hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const activeButtonClass =
  "bg-sidebar-primary/15 text-sidebar-accent-foreground font-medium before:bg-sidebar-primary relative before:absolute before:top-1/2 before:left-0 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-r-full";

const collapsedButtonClass = "size-9 justify-center px-0";

export function SidebarMenuButton({
  icon: Icon,
  label,
  collapsed = false,
  isActive = false,
  tooltipSide = "right",
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const button = (
    <button
      type="button"
      data-active={isActive || undefined}
      className={cn(baseButtonClass, isActive && activeButtonClass, collapsed && collapsedButtonClass, className)}
      {...props}
    >
      {Icon && <Icon />}
      {children}
      {!children && label !== undefined && !collapsed && <span className="truncate">{label}</span>}
    </button>
  );

  if (collapsed && (label || props["aria-label"])) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side={tooltipSide}>{label ?? props["aria-label"]}</TooltipContent>
      </Tooltip>
    );
  }
  return button;
}

export function SidebarMenuLink({
  item,
  collapsed = false,
  badge,
}: {
  item: NavItem;
  collapsed?: boolean;
  badge?: React.ReactNode;
}) {
  const pathname = React.useContext(PathnameContext);
  const isActive = pathname ? isNavItemActive(pathname, item.url) : false;
  const Icon = item.icon;

  const link = (
    <Link
      href={item.url}
      data-active={isActive || undefined}
      className={cn(baseButtonClass, isActive && activeButtonClass, collapsed && collapsedButtonClass)}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon />
      {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
      {!collapsed && badge}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">
          <span className="flex items-center gap-2">
            {item.title}
            {badge}
          </span>
        </TooltipContent>
      </Tooltip>
    );
  }
  return link;
}

export function SidebarGroupLabel({ children, collapsed }: { children: React.ReactNode; collapsed?: boolean }) {
  if (collapsed) return null;
  return (
    <p className="text-sidebar-foreground/50 px-2.5 pt-4 pb-1.5 text-[11px] font-semibold tracking-wider uppercase">
      {children}
    </p>
  );
}

export function SidebarBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <Badge variant="destructive" className="ml-auto h-5 min-w-5 rounded-full px-1.5 text-[10px] tabular-nums">
      {count > 99 ? "99+" : count}
    </Badge>
  );
}

/** Exposed so menu items can compute the active state without a router hook per item. */
export const PathnameContext = React.createContext<string | null>(null);
