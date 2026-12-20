"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowRight, ArrowUpFromLine } from "lucide-react";

import { STOCK_OUT_TYPE_LABELS } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { useStockIn } from "@/features/stock-in/hooks/use-stock-in";
import { useStockOut } from "@/features/stock-out/hooks/use-stock-out";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";

export interface RecentMovementsProps {
  limit?: number;
  className?: string;
}

/** Dashboard widget: the most recent Stock In records (backend-sorted, newest first). */
export function RecentStockInWidget({ limit = 5, className }: RecentMovementsProps) {
  const { data, isLoading, error, refetch } = useStockIn({ limit });
  const items = data?.data ?? [];

  // return (
  //   <Card className={className}>
  //     <CardHeader>
  //       <CardTitle className="flex items-center gap-2">
  //         <ArrowDownToLine className="text-success size-4" />
  //         Recent stock in
  //       </CardTitle>
  //       <CardDescription>Latest receipts, returns and transfers in</CardDescription>
  //       <CardAction>
  //         <Button asChild variant="ghost" size="sm">
  //           <Link href="/stock-in">
  //             View all
  //             <ArrowRight className="size-3.5" />
  //           </Link>
  //         </Button>
  //       </CardAction>
  //     </CardHeader>
  //     <CardContent>
  //       {error ? (
  //         <ErrorState error={error} onRetry={() => void refetch()} compact />
  //       ) : isLoading ? (
  //         <div className="space-y-3">
  //           {Array.from({ length: limit }).map((_, i) => (
  //             <Skeleton key={i} className="h-10 w-full" />
  //           ))}
  //         </div>
  //       ) : items.length === 0 ? (
  //         <EmptyState title="No stock in yet" description="Received stock will appear here." compact />
  //       ) : (
  //         <ul className="divide-y">
  //           {items.map((record) => (
  //             <li key={record.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
  //               <div className="min-w-0 flex-1">
  //                 <Link href={`/stock-in/${record.id}`} className="hover:text-primary block truncate text-sm font-medium">
  //                   {record.items.map((item) => item.product.name).join(", ")}
  //                 </Link>
  //                 <p className="text-muted-foreground truncate text-xs">
  //                   {record.referenceNumber} · {formatRelativeTime(record.date)}
  //                 </p>
  //               </div>
  //               <span className="shrink-0 text-sm font-medium text-success tabular-nums">
  //                 {record.items.map((item) => formatQuantity(item.receivedQuantity, item.product.unit)).join(", ")}
  //               </span>
  //             </li>
  //           ))}
  //         </ul>
  //       )}
  //     </CardContent>
  //   </Card>
  // );
}

/** Dashboard widget: the most recent Stock Out records (backend-sorted, newest first). */
export function RecentStockOutWidget({ limit = 5, className }: RecentMovementsProps) {
  const { data, isLoading, error, refetch } = useStockOut({ limit, sortBy: "issuedAt", sortOrder: "desc" });
  const items = data?.data ?? [];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowUpFromLine className="text-destructive size-4" />
          Recent stock out
        </CardTitle>
        <CardDescription>Latest issues to customers, samples and transfers out</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/stock-out">
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: limit }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState title="No stock out yet" description="Issued stock will appear here." compact />
        ) : (
          <ul className="divide-y">
            {items.map((record) => (
              <li key={record.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <Link href={`/stock-out/${record.id}`} className="hover:text-primary block truncate text-sm font-medium">
                    {record.product?.name ?? "Product"}
                  </Link>
                  <p className="text-muted-foreground truncate text-xs">
                    {record.reference} · {STOCK_OUT_TYPE_LABELS[record.type] ?? record.type} · {formatRelativeTime(record.issuedAt)}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium text-destructive tabular-nums">
                  −{formatQuantity(record.quantity, record.unit)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

