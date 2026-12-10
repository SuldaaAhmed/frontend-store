"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  pageSizeOptions?: readonly number[];
  itemName?: string;
  className?: string;
}

function buildPageList(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  itemName = "items",
  className,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  const canPrev = page > 1;
  const canNext = page < safeTotalPages;

  if (total === 0) return null;

  return (
    <div
      data-slot="pagination"
      className={cn(
        "flex min-w-0 flex-wrap-reverse items-center justify-center gap-2 sm:justify-between",
        className,
      )}
    >
      <div className="text-muted-foreground flex min-w-0 flex-wrap items-center justify-center gap-2 text-sm">
        <span className="tabular-nums">
          Showing{" "}
          <span className="text-foreground font-medium">
            {from}–{to}
          </span>{" "}
          of <span className="text-foreground font-medium tabular-nums">{total}</span> {itemName}
        </span>
        {onLimitChange && (
          <span className="flex items-center gap-2">
            <span className="hidden sm:inline">·</span>
            <Select
              value={String(limit)}
              onValueChange={(v) => onLimitChange(Number(v))}
              disabled={total === 0}
            >
              <SelectTrigger size="sm" className="h-8 w-[88px]" aria-label="Rows per page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size} / page
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </span>
        )}
      </div>

      <nav aria-label="Pagination" className="flex max-w-full flex-wrap items-center justify-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(1)}
          disabled={!canPrev}
          aria-label="First page"
        >
          <ChevronsLeft className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={!canPrev}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>
        {buildPageList(page, safeTotalPages).map((item, index) =>
          item === "ellipsis" ? (
            <span key={`e-${index}`} className="text-muted-foreground px-1.5 text-sm">
              …
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === page ? "default" : "ghost"}
              size="icon-sm"
              className="tabular-nums text-xs"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={!canNext}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(safeTotalPages)}
          disabled={!canNext}
          aria-label="Last page"
        >
          <ChevronsRight className="size-4" />
        </Button>
      </nav>
    </div>
  );
}
