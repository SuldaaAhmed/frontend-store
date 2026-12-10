"use client";

import * as React from "react";
import { Copy, Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface DetailItem {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Span across columns on larger screens. */
  span?: 1 | 2 | 3;
  /** Show a copy-to-clipboard button next to the value. */
  copyable?: boolean;
  /** Render value in monospace (SKUs, references, emails). */
  mono?: boolean;
  className?: string;
}

export interface DetailListProps {
  items: DetailItem[];
  columns?: 1 | 2 | 3;
  className?: string;
  /** Render as bordered rows instead of a grid of label/value pairs. */
  bordered?: boolean;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      aria-label="Copy to clipboard"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center rounded-sm p-0.5"
    >
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
    </button>
  );
}

function Value({ item }: { item: DetailItem }) {
  const { value, mono, copyable } = item;
  const isEmpty = value === null || value === undefined || value === "" || value === false;
  return (
    <dd className={cn("min-w-0 text-sm font-medium wrap-anywhere", mono && "font-mono text-[13px]", item.className)}>
      {isEmpty && value !== false ? (
        <span className="text-muted-foreground font-normal">—</span>
      ) : (
        <span className="inline-flex max-w-full items-center gap-1.5">
          <span className="min-w-0 break-words">{value}</span>
          {copyable && typeof value === "string" && <CopyButton value={value} />}
        </span>
      )}
    </dd>
  );
}

const SPAN_CLASS: Record<1 | 2 | 3, string> = {
  1: "sm:col-span-1",
  2: "sm:col-span-2",
  3: "sm:col-span-2 lg:col-span-3",
};

const GRID_CLASS: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

export function DetailList({ items, columns = 2, className, bordered = false }: DetailListProps) {
  if (bordered) {
    return (
      <dl className={cn("divide-y", className)}>
        {items.map((item, index) => (
          <div key={index} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
            <dt className="text-muted-foreground shrink-0 text-sm">{item.label}</dt>
            <Value item={item} />
          </div>
        ))}
      </dl>
    );
  }

  return (
    <dl className={cn("grid gap-x-6 gap-y-5", GRID_CLASS[columns], className)}>
      {items.map((item, index) => (
        <div key={index} className={cn("min-w-0 space-y-1.5", item.span && SPAN_CLASS[item.span])}>
          <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{item.label}</dt>
          <Value item={item} />
        </div>
      ))}
    </dl>
  );
}

/** Card section with a title and a `DetailList` body. */
export function DetailSection({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-xs", className)}>
      {(title || actions) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            {title && <h3 className="text-sm font-semibold">{title}</h3>}
            {description && <p className="text-muted-foreground text-xs">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
