"use client";

import { UserMenu } from "@/components/layout/user-menu";

export interface SidebarUserProps {
  collapsed?: boolean;
}

/** Footer block of the sidebar — shows the signed-in user and account menu. */
export function SidebarUser({ collapsed = false }: SidebarUserProps) {
  return (
    <div className="border-t border-sidebar-border p-2">
      <UserMenu collapsed={collapsed} align="start" side="right" />
    </div>
  );
}
