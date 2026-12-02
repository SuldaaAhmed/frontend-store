"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, LogOut, Settings, UserRound } from "lucide-react";

import { cn, getInitials } from "@/lib/utils";
import { DASHBOARD_HOME, LOGIN_PATH } from "@/lib/navigation";
import { useAuth } from "@/providers/auth-provider";
import { useConfirm } from "@/hooks/use-confirm";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface UserMenuProps {
  collapsed?: boolean;
  /** Compact = icon-only trigger (used in the topbar on mobile). */
  compact?: boolean;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
}

export function UserMenu({ collapsed = false, compact = false, align = "end", side = "top" }: UserMenuProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [pending, startTransition] = React.useTransition();

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: "Sign out?",
      description: "You will need to sign in again to access the dashboard.",
      confirmText: "Sign out",
    });
    if (!confirmed) return;
    await logout();
    startTransition(() => {
      router.replace(LOGIN_PATH);
      router.refresh();
    });
  };

  const name = user?.name ?? "Guest";
  const email = user?.email ?? "";
  const role = user?.role?.name ?? "";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {compact ? (
            <Button variant="ghost" size="icon" aria-label="Open user menu" className="rounded-full">
              <Avatar className="size-8">
                {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={name} />}
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
              </Avatar>
            </Button>
          ) : (
            <button
              type="button"
              className={cn(
                "hover:bg-sidebar-accent focus-visible:ring-sidebar-ring w-full rounded-md p-2 text-left outline-none focus-visible:ring-2 cursor-pointer",
                collapsed && "flex justify-center p-0",
              )}
              aria-label="Open user menu"
            >
              <span className={cn("flex items-center gap-3", collapsed && "flex-col")}>
                <Avatar className="size-9 shrink-0 border border-sidebar-border">
                  {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={name} />}
                  <AvatarFallback className="bg-primary/20 text-primary text-xs">{getInitials(name)}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{name}</span>
                    <span className="text-sidebar-foreground/60 block truncate text-xs">{role || email}</span>
                  </span>
                )}
                {!collapsed && <ChevronsUpDown className="text-sidebar-foreground/50 size-4 shrink-0" />}
              </span>
            </button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} side={side} sideOffset={collapsed ? 12 : 8} className="w-60">
          <DropdownMenuLabel className="py-2">
            <div className="flex items-center gap-2.5">
              <Avatar className="size-8">
                {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={name} />}
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-muted-foreground truncate text-xs">{email}</p>
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={`${DASHBOARD_HOME}`}>
              <UserRound />
              Dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings/profile">
              <UserRound />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <Settings />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={handleLogout} disabled={pending}>
            <LogOut />
            {pending ? "Signing out…" : "Sign out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog}
    </>
  );
}
