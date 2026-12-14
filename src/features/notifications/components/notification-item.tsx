"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  ClipboardCheck,
  Info,
  PackageX,
  SlidersHorizontal,
  Truck,
} from "lucide-react";

import { cn, humanize } from "@/lib/utils";
import { NOTIFICATION_TYPE_LABELS, type NotificationType } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/date-utils";
import type { AppNotification } from "@/features/notifications/types/notification.types";

const ICONS: Partial<Record<NotificationType, React.ReactNode>> = {
  low_stock: <AlertTriangle className="size-4" />,
  out_of_stock: <PackageX className="size-4" />,
  delivery: <Truck className="size-4" />,
  verification: <ClipboardCheck className="size-4" />,
  reservation: <CalendarClock className="size-4" />,
  adjustment: <SlidersHorizontal className="size-4" />,
  system: <Info className="size-4" />,
};
const DEFAULT_ICON = <Bell className="size-4" />;

const TONES: Partial<Record<NotificationType, string>> = {
  low_stock: "bg-warning/15 text-[color:var(--warning)]",
  out_of_stock: "bg-destructive/10 text-destructive",
  delivery: "bg-info/10 text-info",
  verification: "bg-info/10 text-info",
  reservation: "bg-primary/10 text-primary",
  adjustment: "bg-muted text-muted-foreground",
  system: "bg-muted text-muted-foreground",
};

export function getNotificationTone(type: NotificationType) {
  return TONES[type] ?? TONES.system;
}

export interface NotificationItemProps {
  notification: AppNotification;
  onRead?: (notification: AppNotification) => void;
  compact?: boolean;
  showLink?: boolean;
}

export function NotificationItem({ notification, onRead, compact = false, showLink = true }: NotificationItemProps) {
  const body = (
    <div
      className={cn(
        "hover:bg-accent/40 flex w-full gap-3 rounded-lg px-3 text-left transition-colors",
        compact ? "py-2" : "py-3",
        onRead && "cursor-pointer",
      )}
      onClick={onRead ? () => onRead(notification) : undefined}
      role={onRead ? "button" : undefined}
      tabIndex={onRead ? 0 : undefined}
      onKeyDown={
        onRead
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onRead(notification);
              }
            }
          : undefined
      }
    >
      <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg", getNotificationTone(notification.type))}>
        {ICONS[notification.type] ?? DEFAULT_ICON}
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-start justify-between gap-2">
          <span className={cn("truncate text-sm", notification.read ? "font-medium" : "font-semibold")}>{notification.title}</span>
          {!notification.read && <span className="bg-primary mt-1.5 size-2 shrink-0 rounded-full" aria-label="Unread" />}
        </span>
        {!compact && (
          <span className="text-muted-foreground line-clamp-2 block text-xs">{notification.message}</span>
        )}
        <span className="text-muted-foreground/80 flex items-center gap-1.5 text-[11px]">
          <span>{NOTIFICATION_TYPE_LABELS[notification.type] ?? humanize(notification.type)}</span>
          <span aria-hidden>·</span>
          <time dateTime={notification.createdAt}>{formatRelativeTime(notification.createdAt)}</time>
        </span>
      </span>
    </div>
  );

  if (showLink && notification.link && !onRead) {
    return <Link href={notification.link} className="block rounded-lg">{body}</Link>;
  }
  return body;
}
