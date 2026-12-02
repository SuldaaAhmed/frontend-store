"use client";

import type { TooltipContentProps } from "recharts";

import { formatNumber } from "@/lib/formatters";

function displayValue(value: unknown): string {
  if (Array.isArray(value)) return formatNumber(value[0] as number);
  return formatNumber(value as number | string | null | undefined);
}

/** Compact, theme-aware tooltip for Recharts charts. */
export function ChartTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-xs shadow-md">
      {label !== undefined && <p className="mb-1.5 font-medium">{String(label)}</p>}
      <ul className="space-y-1">
        {payload.map((entry, index) => (
          <li key={index} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: entry.color ?? "var(--primary)" }} />
              <span className="text-muted-foreground">{String(entry.name ?? entry.dataKey ?? "")}</span>
            </span>
            <span className="font-semibold tabular-nums">{displayValue(entry.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
