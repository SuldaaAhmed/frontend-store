"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ClipboardCheck, Eye, XCircle } from "lucide-react";

import { formatDate } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { VERIFICATION_STATUS_LABELS, type VerificationStatus } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { Verification } from "@/features/verification/types/verification.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type ColumnDef } from "@/components/shared/data-table";
import { InlineActions, type RowAction } from "@/components/shared/row-actions";
import { Badge } from "@/components/ui/badge";

export interface VerificationTableProps {
  data: Verification[];
  isLoading?: boolean;
  onReview?: (record: Verification) => void;
}

export function VerificationTypeBadge() {
  return <Badge variant="outline">Physical count</Badge>;
}

export function VerificationTable({ data, isLoading }: VerificationTableProps) {
  const router = useRouter();

  const columns: ColumnDef<Verification>[] = [
    {
      key: "reference",
      header: "Reference",
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => router.push(`/verification/${row.id}`)} className="hover:text-primary font-mono text-xs font-medium">
          {row.reference}
        </button>
      ),
    },
    {
      key: "items",
      header: "Product",
      cell: row => row.items.length > 1 ? row.items.length + " Products" : row.items[0]?.productName ?? "—",
    },
    {
      key: "totalExpected",
      header: "Expected",
      align: "right",
      cell: row => formatNumber(row.totalExpected),
    },
    {
      key: "totalVerified",
      header: "Counted",
      align: "right",
      hideBelow: "sm",
      cell: (row) => {
        if (row.totalVerified !== null && row.totalVerified !== undefined) {
          const mismatch = row.items.some(i => i.receivedQuantity !== i.expectedQuantity);
          return <span className={mismatch ? "font-semibold text-warning tabular-nums" : "text-success tabular-nums"}>{formatNumber(row.totalVerified)}{mismatch && " ⚠"}</span>;
        }
        return <span className="text-muted-foreground">—</span>;
      },
    },
    {
      key: "createdAt",
      header: "Date",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt, "d MMM yyyy")}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={VERIFICATION_STATUS_LABELS[row.status as VerificationStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/verification/${row.id}` },
            { label: "Review", icon: ClipboardCheck, href: `/verification/${row.id}`, hidden: row.status !== "draft", separatorBefore: true },
          ] as RowAction[]}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(row) => row.id}
      isLoading={isLoading}
      emptyIcon={<ClipboardCheck className="size-6" />}
      emptyTitle="No verifications"
      emptyDescription="Request a verification to double-check a stock operation."
      onRowClick={(row) => router.push(`/verification/${row.id}`)}
    />
  );
}

export { CheckCircle2, XCircle, PERMISSIONS };
