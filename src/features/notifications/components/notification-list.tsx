"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BellOff, CheckCheck } from "lucide-react";

import { type NotificationType, DEFAULT_PAGE_SIZE, NOTIFICATION_TYPE_LABELS } from "@/lib/constants";
import { useListParams } from "@/hooks/use-list-params";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/features/notifications/hooks/use-notifications";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { optionsFromLabels } from "@/lib/constants";

type NotificationFilters = {
  read?: string;
  type?: string;
};

export function NotificationList() {
  const router = useRouter();
  const { params, setFilter, page, setPage, limit, setLimit, resetFilters, activeFilterCount } = useListParams<NotificationFilters>({
    read: "all",
    type: "all",
  });
  const { data, isFetching, isLoading, error, refetch } = useNotifications({
    page,
    limit,
    ...(params.read && params.read !== "all" ? { read: params.read === "true" } : {}),
    ...(params.type && params.type !== "all" ? { type: params.type as NotificationType } : {}),
  });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const handleOpen = (notification: { id: string; read: boolean; link?: string | null }) => {
    if (!notification.read) markRead.mutate(notification.id);
    if (notification.link) router.push(notification.link);
  };

  const total = data?.meta.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={params.read ?? "all"}
          onValueChange={(value) => setFilter("read", value)}
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="false">Unread</TabsTrigger>
            <TabsTrigger value="true">Read</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <Select value={params.type ?? "all"} onValueChange={(value) => setFilter("type", value)}>
            <SelectTrigger size="sm" className="w-full max-w-full min-[400px]:w-44" aria-label="Filter by type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {optionsFromLabels(NOTIFICATION_TYPE_LABELS).filter(option => !["system", "reservation"].includes(option.value)).map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {activeFilterCount > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground">
              Reset
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={markAll.isPending || total === 0}
            onClick={() => markAll.mutate()}
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </Button>
        </div>
      </div>

      <Card className="py-0">
        <CardContent className="p-2">
          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : isLoading ? (
            <div className="space-y-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <NotificationItem key={i} notification={{ id: `s-${i}`, title: "Loading…", message: "", type: "system", read: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }} compact />
              ))}
            </div>
          ) : total === 0 ? (
            <EmptyState
              icon={<BellOff className="size-6" />}
              title="No notifications"
              description="Alerts about low stock, deliveries and approvals will show up here."
            />
          ) : (
            <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
              {data?.data.map((notification) => (
                <NotificationItem key={notification.id} notification={notification} onRead={handleOpen} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Pagination
        page={page}
        totalPages={data?.meta.totalPages ?? 1}
        total={total}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        itemName="notifications"
      />
    </div>
  );
}

export { DEFAULT_PAGE_SIZE };
