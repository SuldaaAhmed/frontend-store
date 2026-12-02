"use client";

import { useRouter } from "next/navigation";
import { ArrowDownToLine, MapPin, Pencil, StickyNote, Trash2 } from "lucide-react";

import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { MOVEMENT_STATUS_LABELS, STOCK_IN_TYPE_LABELS, type MovementStatus } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { StockInTypeBadge } from "@/features/stock-in/components/stock-in-table";
import { useConfirm } from "@/hooks/use-confirm";
import { useDeleteStockIn, useStockInRecord } from "@/features/stock-in/hooks/use-stock-in";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface StockInDetailsViewProps {
  recordId: string;
}

/** `/stock-in/[id]` page body. */
export function StockInDetailsView({ recordId }: StockInDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useStockInRecord(recordId);
  const deleteStockIn = useDeleteStockIn();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-in record not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${record.reference}?`,
      description:
        record.status === "completed"
          ? "This record already added stock to the product. Deleting it will not remove that stock — record an adjustment instead if the quantity was wrong."
          : "This cannot be undone.",
      confirmText: "Delete record",
      variant: "destructive",
      onConfirm: () => deleteStockIn.mutateAsync(record.id).then(() => undefined),
    });
    if (ok) {
      router.push("/stock-in");
      router.refresh();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={record.reference}
        description={`${STOCK_IN_TYPE_LABELS[record.type] ?? record.type} · received ${formatDateTime(record.receivedAt)}`}
        backHref="/stock-in"
        backLabel="Back to stock in"
        badge={<StatusBadge status={record.status} label={MOVEMENT_STATUS_LABELS[record.status as MovementStatus] ?? record.status} />}
        actions={
          <div className="flex gap-2">
            <PermissionGuard permission={PERMISSIONS.STOCK_IN_UPDATE}>
              <Button variant="outline" size="sm" onClick={() => router.push(`/stock-in/${record.id}/edit`)}>
                <Pencil className="size-4" />
                Edit
              </Button>
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.STOCK_IN_DELETE}>
              <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => void handleDelete()}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </PermissionGuard>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Goods received" description="What came in and what it cost">
            <DetailList
              columns={2}
              items={[
                { label: "Type", value: <StockInTypeBadge type={record.type} /> },
                { label: "Status", value: <StatusBadge status={record.status} label={MOVEMENT_STATUS_LABELS[record.status as MovementStatus] ?? record.status} /> },
                { label: "Product", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${record.productId}`)}>{record.product?.name ?? "—"}</button> },
                { label: "Quantity", value: <span className="font-semibold text-success tabular-nums">+{formatQuantity(record.quantity, record.unit)}</span> },
                { label: record.type === "customer_return" ? "Customer" : "Supplier", value: record.customer?.name ?? record.supplierName ?? "—" },
                ...(record.invoiceNumber ? [{ label: "Invoice", value: record.invoiceNumber, mono: true }] : []),
                { label: "Received at", value: formatDateTime(record.receivedAt) },
                { label: "Received by", value: record.receivedBy ?? "System" },
              ]}
            />
          </DetailSection>

          {(record.sourceLocation || record.destinationLocation || record.note) && (
            <Card>
              <CardHeader>
                <CardTitle>Additional details</CardTitle>
                <CardDescription>Locations and notes for this receipt</CardDescription>
              </CardHeader>
              <CardContent>
                <DetailList
                  columns={1}
                  bordered
                  items={[
                    ...(record.sourceLocation ? [{ label: "Source location", value: <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{record.sourceLocation}</span> }] : []),
                    ...(record.destinationLocation ? [{ label: "Destination location", value: <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{record.destinationLocation}</span> }] : []),
                    ...(record.invoiceNumber ? [{ label: "Invoice", value: record.invoiceNumber, mono: true }] : []),
                    ...(record.note ? [{ label: "Note", value: <span className="inline-flex items-start gap-1.5"><StickyNote className="mt-0.5 size-3.5 shrink-0" />{record.note}</span> }] : []),
                  ]}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="text-muted-foreground size-4" />
              Summary
            </CardTitle>
            <CardDescription>Recorded {formatDate(record.receivedAt)}</CardDescription>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={1}
              bordered
              items={[
                { label: "Units received", value: <span className="tabular-nums">{formatQuantity(record.quantity, record.unit)}</span> },
                { label: "Created", value: formatDate(record.createdAt) },
                { label: "Updated", value: formatDate(record.updatedAt) },
              ]}
            />
          </CardContent>
        </Card>
      </div>
      {dialog}
    </div>
  );
}
