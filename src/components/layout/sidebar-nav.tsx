"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_GROUPS } from "@/lib/navigation";
import { usePermissions } from "@/hooks/use-permissions";
import { useUnreadCount } from "@/features/notifications/hooks/use-notifications";
import { PathnameContext, SidebarBadge, SidebarMenuLink } from "@/components/layout/sidebar-menu";

export interface SidebarNavProps {
  collapsed?: boolean;
  className?: string;
}

export function SidebarNav({ collapsed = false, className }: SidebarNavProps) {
  const pathname = usePathname();
  const { hasPermission } = usePermissions();
  const { data: unread = 0 } = useUnreadCount();

  const groups = React.useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => !item.permission || hasPermission(item.permission)),
      })).filter((group) => group.items.length > 0),
    [hasPermission],
  );

  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>({});

  const toggleGroup = (id: string) => setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <PathnameContext.Provider value={pathname}>
      <nav aria-label="Main navigation" className={cn("space-y-1", className)}>
        {groups.map((group) => {
          const containsActive = group.items.some((item) => pathname === item.url || pathname.startsWith(`${item.url}/`));
          const isCollapsedByUser = collapsedGroups[group.id] === true;
          const showItems = collapsed || !isCollapsedByUser;

          return (
            <div key={group.id} className="relative">
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={showItems}
                  className={cn(
                    "hover:text-sidebar-foreground flex w-full items-center justify-between px-2.5 pt-4 pb-1.5 text-[11px] font-semibold tracking-wider uppercase cursor-pointer",
                    containsActive ? "text-sidebar-foreground" : "text-sidebar-foreground/50",
                  )}
                >
                  {group.label}
                  <ChevronDown className={cn("size-3.5 transition-transform", !showItems && "-rotate-90")} />
                </button>
              ) : (
                <div className="mx-auto my-2 h-px w-6 bg-sidebar-border" aria-hidden />
              )}

              {showItems && (
                <ul className="space-y-0.5">
                  {group.items.map((item) => (
                    <li key={item.url}>
                      <SidebarMenuLink
                        item={item}
                        collapsed={collapsed}
                        badge={item.badge === "notifications" ? <SidebarBadge count={unread} /> : undefined}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </PathnameContext.Provider>
  );
}
