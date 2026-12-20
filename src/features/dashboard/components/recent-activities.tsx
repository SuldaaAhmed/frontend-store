"use client";

import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  History,
  LogIn,
  LogOut,
  PackagePlus,
  PackageX,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { ACTIVITY_ACTION_LABELS, type ActivityAction } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/date-utils";
import { getInitials } from "@/lib/utils";
import { useRecentActivities } from "@/features/dashboard/hooks/use-dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";

const ACTION_ICONS: Record<ActivityAction, LucideIcon> = {
  create: Plus,
  update: Pencil,
  delete: PackageX,
  login: LogIn,
  logout: LogOut,
  approve: CheckCircle2,
  reject: XCircle,
  cancel: XCircle,
  fulfill: ClipboardCheck,
  dispose: Trash2,
  status_change: RefreshCw,
  export: Activity,
};

const ACTION_TONES: Record<ActivityAction, string> = {
  create: "bg-success/10 text-success",
  update: "bg-info/10 text-info",
  delete: "bg-destructive/10 text-destructive",
  login: "bg-muted text-muted-foreground",
  logout: "bg-muted text-muted-foreground",
  approve: "bg-success/10 text-success",
  reject: "bg-destructive/10 text-destructive",
  cancel: "bg-warning/15 text-[color:var(--warning)]",
  fulfill: "bg-primary/10 text-primary",
  dispose: "bg-muted text-muted-foreground",
  status_change: "bg-info/10 text-info",
  export: "bg-muted text-muted-foreground",
};

export interface RecentActivitiesProps {
  limit?: number;
  className?: string;
  showHeader?: boolean;
}

/** Timeline of the latest audit entries. */
export function RecentActivities({ limit = 8, className, showHeader = true }: RecentActivitiesProps) {
  const { data, isLoading, error, refetch } = useRecentActivities(limit);
  const items = data ?? [];

  const body = error ? (
    <ErrorState error={error} onRetry={() => void refetch()} compact />
  ) : isLoading ? (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  ) : items.length === 0 ? (
    <EmptyState icon={<History className="size-6" />} title="No recent activity" description="Actions performed by your team will appear here." compact />
  ) : (
    <ol className="relative space-y-1">
      {items.map((activity, index) => {
        const Icon = ACTION_ICONS[activity.action] ?? Activity;
        return (
          <li key={activity.id} className="relative flex gap-3 py-2">
            {index < items.length - 1 && (
              <span aria-hidden className="bg-border absolute top-9 bottom-0 left-[15px] w-px" />
            )}
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="text-[11px]">{getInitials(activity.userName ?? "System")}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-sm leading-snug">
                <span className="font-medium">{activity.userName ?? "System"}</span>{" "}
                <span className="text-muted-foreground">{activity.description.replace(/^[^ ]+ /, "")}</span>
              </p>
              <p className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
                <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium", ACTION_TONES[activity.action] ?? ACTION_TONES.update)}>
                  <Icon className="size-3" />
                  {ACTIVITY_ACTION_LABELS[activity.action] ?? activity.action}
                </span>
                <span aria-hidden>·</span>
                <span className="truncate">{activity.entity.replace(/_/g, " ")}</span>
                <span aria-hidden>·</span>
                <time dateTime={activity.createdAt}>{formatRelativeTime(activity.createdAt)}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );

  if (!showHeader) {
    return <div className={className}>{body}</div>;
  }

  // return (
  //   <Card className={className}>
  //     <CardHeader>
  //       <CardTitle>Recent activity</CardTitle>
  //       <CardDescription>What your team has been doing</CardDescription>
  //       <CardAction>
  //         <Button asChild variant="ghost" size="sm">
  //           <Link href="/activity-logs">
  //             <History className="size-3.5" />
  //             View logs
  //           </Link>
  //         </Button>
  //       </CardAction>
  //     </CardHeader>
  //     <CardContent>{body}</CardContent>
  //   </Card>
  // );


  


}

export { PackagePlus };
