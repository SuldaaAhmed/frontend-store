"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ClipboardCheck, Eye, XCircle } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { VERIFICATION_STATUS_LABELS, VERIFICATION_TYPE_LABELS, type VerificationStatus, type VerificationType } from "@/lib/constants";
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

export function VerificationTypeBadge({ type }: { type: VerificationType }) {
  const variant = type === "stock_in" ? "success" : type === "stock_out" ? "secondary" : type === "delivery" ? "info" : "outline";
  return <Badge variant={variant}>{VERIFICATION_TYPE_LABELS[type] ?? type}</Badge>;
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
    { key: "type", header: "Type", cell: (row) => <VerificationTypeBadge type={row.type} /> },
    {
      key: "relatedReference",
      header: "Related record",
      hideBelow: "md",
      cell: (row) => <span className="text-muted-foreground font-mono text-xs">{row.relatedReference ?? "—"}</span>,
    },
    {
      key: "items",
      header: "Items",
      cell: (row) => (
        <span className="block max-w-xs">
          <span className="block truncate text-sm">{row.items.map((item) => item.productName).join(", ")}</span>
          <span className="text-muted-foreground text-[11px]">{row.items.length} line{row.items.length === 1 ? "" : "s"} · expected {formatNumber(row.totalExpected)}</span>
        </span>
      ),
    },
    {
      key: "totalVerified",
      header: "Verified",
      align: "right",
      hideBelow: "sm",
      cell: (row) => {
        if (row.status !== "pending" && row.totalVerified !== null && row.totalVerified !== undefined) {
          const mismatch = row.totalVerified !== row.totalExpected;
          return <span className={mismatch ? "font-semibold text-warning tabular-nums" : "text-success tabular-nums"}>{formatNumber(row.totalVerified)}{mismatch && " ⚠"}</span>;
        }
        return <span className="text-muted-foreground">—</span>;
      },
    },
    {
      key: "requestedBy.name",
      header: "Requested by",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{row.requestedBy?.name ?? "—"}</span>,
    },
    {
      key: "createdAt",
      header: "Created",
      hideBelow: "lg",
      sortable: true,
      cell: (row) => <span className="text-muted-foreground">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} label={VERIFICATION_STATUS_LABELS[row.status as VerificationStatus] ?? row.status} />,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (row) => (
        <InlineActions
          actions={[
            { label: "View", icon: Eye, href: `/verification/${row.id}` },
            { label: "Review", icon: ClipboardCheck, href: `/verification/${row.id}`, hidden: row.status !== "pending", separatorBefore: true },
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
