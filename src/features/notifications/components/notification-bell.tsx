"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, BellOff, CheckCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { useNotifications, useMarkNotificationRead, useUnreadCount } from "@/features/notifications/hooks/use-notifications";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { AppNotification } from "@/features/notifications/types/notification.types";

export function NotificationBell({ className }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const { data: unread = 0 } = useUnreadCount();
  const { data, isLoading } = useNotifications({ limit: 5, page: 1 }, open);
  const markRead = useMarkNotificationRead();

  const handleClick = (notification: AppNotification) => {
    if (!notification.read) markRead.mutate(notification.id);
    setOpen(false);
    if (notification.link) router.push(notification.link);
  };

  const items = data?.data ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
              className={cn("relative text-muted-foreground", className)}
            >
              <Bell className="size-4" />
              {unread > 0 && (
                <span className="bg-destructive text-destructive-foreground absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">Notifications</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-muted-foreground text-xs">{unread ? `${unread} unread` : "You're all caught up"}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={unread === 0 || markRead.isPending}
            onClick={() => markRead.mutate(items.find((n) => !n.read)!.id)}
            className="text-xs"
          >
            Mark all read
          </Button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="size-8 rounded-lg" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 py-10 text-center text-sm">
              <BellOff className="size-6" />
              No notifications yet.
            </div>
          ) : (
            items.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onRead={handleClick} compact />
            ))
          )}
        </div>

        <Separator />
        <div className="p-1.5">
          <Button asChild variant="ghost" size="sm" className="w-full justify-center">
            <Link href="/notifications" onClick={() => setOpen(false)}>
              <CheckCheck className="size-4" />
              View all notifications
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
