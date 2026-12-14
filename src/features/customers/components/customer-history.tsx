
"use client";

import * as React from "react";
import { History } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/date-utils";
import {
  formatCurrency,
  formatNumber,
} from "@/lib/formatters";

import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  DataTable,
  type ColumnDef,
} from "@/components/shared/data-table";

import { ErrorState } from "@/components/shared/error-state";

import { useCustomerHistory } from "@/features/customers/hooks/use-customers";

import type {
  CustomerHistoryEntry,
  CustomerHistoryType,
} from "@/features/customers/types/customer.types";

/* -------------------------------------------------------------------------- */
/* Activity labels                                                            */
/* -------------------------------------------------------------------------- */

const TYPE_META: Record<
  CustomerHistoryType,
  {
    label: string;
    variant:
    | "default"
    | "secondary"
    | "success"
    | "destructive"
    | "outline";
  }
> = {
  reservation: { label: "Reservation", variant: "outline" },
  stock_out: {
    label: "Stock out",
    variant: "secondary",
  },
  stock_in: {
    label: "Customer return",
    variant: "success",
  },
};

const TYPE_FILTERS = [
  { value: "reservation", label: "Reservations" },
  {
    value: "all",
    label: "All activity",
  },
  {
    value: "stock_out",
    label: "Stock out",
  },
  {
    value: "stock_in",
    label: "Customer returns",
  },
];

/* -------------------------------------------------------------------------- */
/* Props                                                                      */
/* -------------------------------------------------------------------------- */

export interface CustomerHistoryProps {
  customerId: string;
  limit?: number;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/* Customer history component                                                 */
/* -------------------------------------------------------------------------- */

export function CustomerHistory({
  customerId,
  limit = 10,
  className,
}: CustomerHistoryProps) {
  const [type, setType] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useCustomerHistory(customerId, {
    page,
    limit,
    type:
      type !== "all"
        ? (type as CustomerHistoryType)
        : undefined,
  });

  /* ------------------------------------------------------------------------ */
  /* Table columns                                                            */
  /* ------------------------------------------------------------------------ */

  const columns: ColumnDef<CustomerHistoryEntry>[] = [
    {
      key: "createdAt",
      header: "Date",
      cell: (row) => (
        <span className="whitespace-nowrap">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      cell: (row) => {
        const meta = TYPE_META[row.type];

        return (
          <Badge variant={meta.variant}>
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: "reference",
      header: "Reference",
      hideBelow: "sm",
      cell: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.reference}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (row) => (
        <span className="block max-w-xs truncate">
          {row.description}
        </span>
      ),
    },
    {
      key: "quantity",
      header: "Qty",
      align: "right",
      hideBelow: "md",
      cell: (row) => (
        <span className="tabular-nums">
          {formatNumber(row.quantity)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (row) => (
        <span className="tabular-nums">
          {row.amount == null
            ? "—"
            : formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      hideBelow: "lg",
      cell: (row) => (
        <Badge variant="outline">
          {row.status}
        </Badge>
      ),
    },
  ];

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <Select
          value={type}
          onValueChange={(next) => {
            setType(next);
            setPage(1);
          }}
        >
          <SelectTrigger
            size="sm"
            className="w-40"
            aria-label="Filter activity type"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {TYPE_FILTERS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="text-xs text-muted-foreground">
          {data?.meta.total ?? 0} records
        </span>
      </div>

      {error ? (
        <ErrorState
          error={error}
          onRetry={() => void refetch()}
          compact
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            rowKey={(row) => row.id}
            isLoading={isLoading}
            dense
            emptyIcon={
              <History className="size-5" />
            }
            emptyTitle="No activity yet"
            emptyDescription="Customer stock outs and returns will appear here."
          />

          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            total={data?.meta.total ?? 0}
            limit={limit}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
