
"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, PackageX } from "lucide-react";

import { formatQuantity } from "@/lib/formatters";
import {
  useLowStockWidget,
  useOutOfStockWidget,
} from "@/features/dashboard/hooks/use-dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";

export interface LowStockWidgetProps {
  limit?: number;
  className?: string;
}

export function LowStockWidget({
  limit = 5,
  className,
}: LowStockWidgetProps) {
  const { data, isLoading, error, refetch } = useLowStockWidget(limit);
  const items = data ?? [];

  // return (
  //   <Card className={className}>
  //     <CardHeader>
  //       <CardTitle className="flex items-center gap-2">
  //         <AlertTriangle className="text-warning size-4" />
  //         Low stock
  //       </CardTitle>

  //       <CardDescription>
  //         Products at or below their minimum level
  //       </CardDescription>

  //       <CardAction>
  //         <Button asChild variant="ghost" size="sm">
  //           <Link href="/inventory/low-stock">
  //             View all
  //             <ArrowRight className="size-3.5" />
  //           </Link>
  //         </Button>
  //       </CardAction>
  //     </CardHeader>

  //     <CardContent>
  //       {error ? (
  //         <ErrorState
  //           error={error}
  //           onRetry={() => void refetch()}
  //           compact
  //         />
  //       ) : isLoading ? (
  //         <div className="space-y-3">
  //           {Array.from({ length: limit }).map((_, index) => (
  //             <Skeleton key={index} className="h-10 w-full" />
  //           ))}
  //         </div>
  //       ) : items.length === 0 ? (
  //         <EmptyState
  //           title="All stocked up"
  //           description="No products are below their minimum level."
  //           compact
  //         />
  //       ) : (
  //         <ul className="divide-y">
  //           {items.map((item) => {
  //             const ratio = Math.min(
  //               1,
  //               item.quantity / Math.max(1, item.minStockLevel),
  //             );

  //             return (
  //               <li
  //                 key={item.productId}
  //                 className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
  //               >
  //                 <div className="min-w-0 flex-1">
  //                   <Link
  //                     href={`/inventory/${item.productId}`}
  //                     className="hover:text-primary block wrap-anywhere text-sm font-medium"
  //                   >
  //                     {item.name}
  //                   </Link>

  //                   <p className="text-muted-foreground truncate text-xs">
  //                     {item.category ?? "Uncategorised"}
  //                   </p>
  //                 </div>

  //                 <div className="w-20 shrink-0 text-right sm:w-28">
  //                   <p className="text-sm font-semibold tabular-nums">
  //                     {formatQuantity(item.quantity, item.unit)}
  //                   </p>

  //                   <p className="text-muted-foreground text-[11px]">
  //                     min {item.minStockLevel}
  //                   </p>

  //                   <div className="bg-muted mt-1 h-1.5 w-full overflow-hidden rounded-full">
  //                     <div
  //                       className="bg-warning h-full rounded-full"
  //                       style={{
  //                         width: `${Math.max(8, ratio * 100)}%`,
  //                       }}
  //                     />
  //                   </div>
  //                 </div>
  //               </li>
  //             );
  //           })}
  //         </ul>
  //       )}
  //     </CardContent>
  //   </Card>
  // );
}

export function OutOfStockWidget({
  limit = 5,
  className,
}: LowStockWidgetProps) {
  const { data, isLoading, error, refetch } =
    useOutOfStockWidget(limit);

  const items = data ?? [];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PackageX className="text-destructive size-4" />
          Out of stock
        </CardTitle>

        <CardDescription>
          Products that need replenishment now
        </CardDescription>

        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/inventory/out-of-stock">
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {error ? (
          <ErrorState
            error={error}
            onRetry={() => void refetch()}
            compact
          />
        ) : isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: limit }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing is out of stock"
            description="Every product has at least one unit on hand."
            compact
          />
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/inventory/${item.productId}`}
                    className="hover:text-primary block wrap-anywhere text-sm font-medium"
                  >
                    {item.name}
                  </Link>

                  <p className="text-muted-foreground truncate text-xs">
                    {item.category ?? "Uncategorised"}
                  </p>
                </div>

                <span className="text-destructive shrink-0 text-xs font-medium">
                  {formatQuantity(item.quantity, item.unit)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
