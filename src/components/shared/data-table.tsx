"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from "lucide-react";

import { cn, compareValues, getPath } from "@/lib/utils";
import type { SortState } from "@/types/common.types";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";

export interface ColumnDef<T> {
  /** Unique key; also used as the default accessor (dot notation supported). */
  key: string;
  header: React.ReactNode;
  /** Custom cell renderer. Defaults to `getPath(row, key)`. */
  cell?: (row: T, index: number) => React.ReactNode;
  /** Value used for client-side sorting. Defaults to `getPath(row, key)`. */
  accessor?: (row: T) => unknown;
  className?: string;
  headerClassName?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  /** Hide the column below this breakpoint. */
  hideBelow?: "sm" | "md" | "lg" | "xl";
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T, index: number) => React.Key;
  isLoading?: boolean;
  loadingRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: T) => void;
  /** Controlled sorting (server-side). Leave undefined for client-side sorting. */
  sort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  footer?: React.ReactNode;
  className?: string;
  tableClassName?: string;
  dense?: boolean;
}

const HIDE_CLASS: Record<NonNullable<ColumnDef<unknown>["hideBelow"]>, string> = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
};

const ALIGN_CLASS: Record<NonNullable<ColumnDef<unknown>["align"]>, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

function cellValue<T>(row: T, column: ColumnDef<T>): React.ReactNode {
  if (column.cell) return column.cell(row, 0);
  const value = column.accessor ? column.accessor(row) : getPath(row, column.key);
  if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading = false,
  loadingRows = 5,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyIcon,
  emptyAction,
  onRowClick,
  sort,
  onSortChange,
  footer,
  className,
  tableClassName,
  dense = false,
}: DataTableProps<T>) {
  const [showAllColumns, setShowAllColumns] = React.useState(false);
  const canRevealColumns = columns.some((column) => column.hideBelow);
  const [internalSort, setInternalSort] = React.useState<SortState | null>(null);
  const effectiveSort = onSortChange ? (sort ?? null) : internalSort;

  const sorted = React.useMemo(() => {
    if (!effectiveSort) return data;
    const column = columns.find((c) => c.key === effectiveSort.key);
    const get = (row: T) =>
      column?.accessor ? column.accessor(row) : getPath(row, column?.key ?? effectiveSort.key);
    return [...data].sort((a, b) => {
      const result = compareValues(get(a), get(b));
      return effectiveSort.order === "asc" ? result : -result;
    });
  }, [data, effectiveSort, columns]);

  const toggleSort = (key: string) => {
    let next: SortState | null;
    if (effectiveSort?.key !== key) next = { key, order: "asc" };
    else if (effectiveSort.order === "asc") next = { key, order: "desc" };
    else next = null;
    if (onSortChange) onSortChange(next);
    else setInternalSort(next);
  };

  return (
    <div data-slot="data-table" className={cn("w-full min-w-0", className)}>
      {canRevealColumns && sorted.length > 0 && (
        <div className="flex justify-end px-2 pb-1 xl:hidden print:hidden">
          <Button type="button" variant="ghost" size="sm" aria-pressed={showAllColumns}
            onClick={() => setShowAllColumns((show) => !show)}>
            {showAllColumns ? "Use compact columns" : "Show all columns"}
          </Button>
        </div>
      )}
      <Table className={cn(tableClassName)}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead
                key={column.key}
                scope="col"
                className={cn(
                  ALIGN_CLASS[column.align ?? "left"],
                  !showAllColumns && column.hideBelow && HIDE_CLASS[column.hideBelow],
                  column.headerClassName,
                )}
                aria-sort={
                  effectiveSort?.key === column.key
                    ? effectiveSort.order === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {column.sortable ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(column.key)}
                    className={cn(
                      "inline-flex items-center gap-1 cursor-pointer hover:text-foreground transition-colors",
                      effectiveSort?.key === column.key && "text-foreground",
                    )}
                  >
                    {column.header}
                    {effectiveSort?.key === column.key ? (
                      effectiveSort.order === "asc" ? (
                        <ArrowUp className="size-3.5" />
                      ) : (
                        <ArrowDown className="size-3.5" />
                      )
                    ) : (
                      <ArrowUpDown className="size-3.5 opacity-50" />
                    )}
                  </button>
                ) : (
                  column.header
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: loadingRows }).map((_, rowIndex) => (
              <TableRow key={`skeleton-${rowIndex}`}>
                {columns.map((column, colIndex) => (
                  <TableCell
                    key={`${column.key}-${colIndex}`}
                    className={cn(dense && "py-2", !showAllColumns && column.hideBelow && HIDE_CLASS[column.hideBelow])}
                  >
                    <Skeleton className="h-4 w-full max-w-[160px]" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : sorted.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="p-0 whitespace-normal">
                <EmptyState
                  icon={emptyIcon ?? <Inbox className="size-6" />}
                  title={emptyTitle}
                  description={emptyDescription}
                  action={emptyAction}
                  className="py-14"
                />
              </TableCell>
            </TableRow>
          ) : (
            sorted.map((row, index) => (
              <TableRow
                key={rowKey(row, index)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(onRowClick && "cursor-pointer")}
                data-index={index}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn(
                      ALIGN_CLASS[column.align ?? "left"],
                      dense && "py-2",
                      !showAllColumns && column.hideBelow && HIDE_CLASS[column.hideBelow],
                      column.className,
                    )}
                  >
                    {column.cell ? column.cell(row, index) : cellValue(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
        {footer ? <TableFooter>{footer}</TableFooter> : null}
      </Table>
    </div>
  );
}

/** Convenience accessor for nested keys in column definitions. */
export function accessorFor<T>(key: string): (row: T) => unknown {
  return (row: T) => getPath(row, key);
}
