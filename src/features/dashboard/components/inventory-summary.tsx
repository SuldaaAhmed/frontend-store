"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatNumber } from "@/lib/formatters";
import { useInventorySummary } from "@/features/dashboard/hooks/use-dashboard";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ChartTooltip } from "@/components/shared/chart-tooltip";

export interface InventorySummaryProps {
  days?: number;
  onDaysChange?: (days: number) => void;
  className?: string;
}

/** Stock-in vs stock-out trend for the dashboard. */
export function InventorySummary({ days = 14, onDaysChange, className }: InventorySummaryProps) {
  const { data, isLoading, error, refetch } = useInventorySummary(days);
  const points = data?.points ?? [];
  const isEmpty = !isLoading && points.every((p) => p.stockIn === 0 && p.stockOut === 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Stock movements</CardTitle>
        <CardDescription>
          Units received vs issued over the last {days} days
          {data ? ` · ${formatNumber(data.totalIn)} in / ${formatNumber(data.totalOut)} out` : ""}
        </CardDescription>
        {onDaysChange && (
          <CardAction>
            <Select value={String(days)} onValueChange={(value) => onDaysChange(Number(value))}>
              <SelectTrigger size="sm" className="w-28" aria-label="Chart range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="14">Last 14 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : isEmpty ? (
          <EmptyState title="No movements in this period" description="Stock in and stock out activity will appear here." compact />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradStockIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradStockOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} minTickGap={28} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} allowDecimals={false} width={44} />
                <Tooltip content={(props) => <ChartTooltip {...props} />} cursor={{ stroke: "var(--border)", strokeDasharray: "3 3" }} />
                <Legend verticalAlign="top" align="right" height={28} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="stockIn" name="Stock in" stroke="var(--chart-1)" strokeWidth={2} fill="url(#gradStockIn)" />
                <Area type="monotone" dataKey="stockOut" name="Stock out" stroke="var(--chart-3)" strokeWidth={2} fill="url(#gradStockOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
