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
  /** Optional field priority in compact tables. Cards retain every field. */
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

  const actionColumn = columns.find((c) => c.key === "actions");
  const [titleColumn, ...detailColumns] = columns.filter((c) => c !== actionColumn);
  const sortable = columns.filter((c) => c.sortable);

  const setSort = (next: SortState | null) => {
    if (onSortChange) onSortChange(next);
    else setInternalSort(next);
  };

  const toggleSort = (key: string) => {
    let next: SortState | null;
    if (effectiveSort?.key !== key) next = { key, order: "asc" };
    else if (effectiveSort.order === "asc") next = { key, order: "desc" };
    else next = null;
    setSort(next);
  };

  return (
    <div data-slot="data-table" className={cn("w-full min-w-0", className)}>
      <div className="record-cards space-y-3 print:hidden">
        {sortable.length > 0 && sorted.length > 1 && !isLoading && (
          <div className="flex items-center justify-end gap-2">
            <select
              aria-label="Sort by"
              value={effectiveSort?.key ?? ""}
              onChange={(e) => setSort(e.target.value ? { key: e.target.value, order: "asc" } : null)}
              className="border-input bg-card h-9 rounded-lg border px-3 text-sm"
            >
              <option value="">Sort by</option>
              {sortable.map((column) => (
                <option key={column.key} value={column.key}>
                  {typeof column.header === "string" ? column.header : column.key}
                </option>
              ))}
            </select>
            {effectiveSort && (
              <Button type="button" variant="outline" size="icon-sm"
                aria-label={effectiveSort.order === "asc" ? "Sort descending" : "Sort ascending"}
                onClick={() => setSort({ key: effectiveSort.key, order: effectiveSort.order === "asc" ? "desc" : "asc" })}>
                {effectiveSort.order === "asc" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
              </Button>
            )}
          </div>
        )}
        {isLoading ? (
          Array.from({ length: loadingRows }).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={emptyIcon ?? <Inbox className="size-6" />}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
            className="py-14"
          />
        ) : (
          sorted.map((row, index) => (
            <article
              key={rowKey(row, index)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "bg-card min-w-0 overflow-hidden rounded-xl border text-sm shadow-xs",
                onRowClick && "active:bg-muted/50 cursor-pointer transition-colors",
              )}
            >
              <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
                <div className="min-w-0 flex-1 text-base font-semibold wrap-anywhere [&_a]:max-w-full">
                  {titleColumn &&
                    (titleColumn.cell ? titleColumn.cell(row, index) : cellValue(row, titleColumn))}
                </div>
                {actionColumn && (
                  <div className="shrink-0">
                    {actionColumn.cell ? actionColumn.cell(row, index) : cellValue(row, actionColumn)}
                  </div>
                )}
              </header>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-3">
                {detailColumns.map((column) => (
                  <div key={column.key} className="min-w-0 odd:last:col-span-2">
                    <dt className="text-muted-foreground mb-0.5 text-xs">{column.header}</dt>
                    <dd className="min-w-0 font-medium wrap-anywhere [&>*]:items-start [&>*]:justify-start [&>*]:text-left">
                      {column.cell ? column.cell(row, index) : cellValue(row, column)}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))
        )}
        {footer && !isLoading ? (
          <Table className="max-md:min-w-0! max-md:w-full!">
            <TableFooter>{footer}</TableFooter>
          </Table>
        ) : null}
      </div>

      {/* Tablet, desktop iyo print: table */}
      <div className="record-list min-w-0 print:block">
      <Table className={cn("print:w-full! print:min-w-0!", tableClassName)}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead
                key={column.key}
                scope="col"
                data-field={column.key}
                data-priority={column.key === "status" ? undefined : column.hideBelow}
                title={typeof column.header === "string" ? column.header : undefined}
                className={cn(
                  ALIGN_CLASS[column.align ?? "left"],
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
                    data-priority={column.key === "status" ? undefined : column.hideBelow}
                    className={cn(dense && "py-2")}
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
                    data-field={column.key}
                    data-priority={column.key === "status" ? undefined : column.hideBelow}
                    onMouseEnter={event => {
                      const cell = event.currentTarget;
                      if (column.key !== "actions") cell.title = cell.innerText.trim();
                    }}
                    className={cn(
                      ALIGN_CLASS[column.align ?? "left"],
                      dense && "py-2",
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
    </div>
  );
}

/** Convenience accessor for nested keys in column definitions. */
export function accessorFor<T>(key: string): (row: T) => unknown {
  return (row: T) => getPath(row, key);
}