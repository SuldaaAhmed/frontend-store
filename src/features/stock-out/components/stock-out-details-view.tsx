"use client";

import { useRouter } from "next/navigation";
import { ArrowUpFromLine, MapPin, Pencil, StickyNote, Trash2, Truck } from "lucide-react";

import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { STOCK_OUT_TYPE_LABELS } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { StockOutTypeBadge } from "@/features/stock-out/components/stock-out-table";
import { useConfirm } from "@/hooks/use-confirm";
import { useDeleteStockOut, useStockOutRecord } from "@/features/stock-out/hooks/use-stock-out";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { stockOutStatusLabels, type StockOutStatus } from "@/features/stock-out/types/stock-out.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface StockOutDetailsViewProps {
  recordId: string;
}

/** `/stock-out/[id]` page body. */
export function StockOutDetailsView({ recordId }: StockOutDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useStockOutRecord(recordId);
  const deleteStockOut = useDeleteStockOut();
  const { confirm, dialog } = useConfirm();

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-out record not found" onRetry={() => void refetch()} />;
  }

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${record.reference}?`,
      description:
        record.status === "completed"
          ? "This record already deducted stock. Deleting it will not return that stock — record a stock-in or adjustment instead."
          : "This cannot be undone.",
      confirmText: "Delete record",
      variant: "destructive",
      onConfirm: () => deleteStockOut.mutateAsync(record.id).then(() => undefined),
    });
    if (ok) {
      router.push("/stock-out");
      router.refresh();
    }
  };

  const items = [
    { label: "Type", value: <StockOutTypeBadge type={record.type} /> },
    { label: "Status", value: <StatusBadge status={record.transferStatus ?? record.status} label={record.transferStatus ? undefined : stockOutStatusLabels[record.status as StockOutStatus] ?? record.status} /> },
    ...(record.items ?? []).flatMap(item => item.itemCorrection ? [{
      label: "Audited correction", value: item.product?.name + " / " + item.itemCorrection.id,
    }] : []),
    ...(record.transferStatus ? [{ label: "Source warehouse", value: record.sourceWarehouse?.name }] : []),
    ...(record.transferStatus || (record.items?.length ?? 0) > 1 ? [
      { label: "Products", value: <ul>{record.items?.map(item => <li key={item.productId}>{item.product?.name} · {formatQuantity(item.quantity, item.product?.unit)}{item.note ? ` · ${item.note}` : ""}</li>)}</ul> },
    ] : [
      { label: "Product", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${record.productId}`)}>{record.product?.name ?? "?"}</button> },
    ]),
    { label: "Quantity", value: <span className="font-semibold text-destructive tabular-nums">−{formatQuantity(record.quantity, record.unit)}</span> },
    { label: "Issued at", value: formatDateTime(record.issuedAt) },
    { label: "Issued by", value: record.createdBy ?? "System" },
    ...(["credit_sale", "cash_sale", "delivery"].includes(record.type) ? [{ label: "Sales", value: record.sales?.name ?? "Not assigned" }] : []),
    ...(record.invoiceNumber ? [{ label: "Invoice", value: record.invoiceNumber }] : []),
    ...(record.customer?.name ? [{ label: "Customer", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/customers/${record.customerId}`)}>{record.customer.name}</button> }] : []),
    ...(record.customerName ? [{ label: "Recipient", value: record.customerName }] : []),
    ...(record.deliveryStaff?.name ? [{ label: "Delivery staff", value: <span className="inline-flex items-center gap-1.5"><Truck className="size-3.5" />{record.deliveryStaff.name}</span> }] : []),
    ...(record.deliveryId ? [{ label: "Delivery", value: <button type="button" className="hover:text-primary font-mono text-xs" onClick={() => router.push(`/deliveries/${record.deliveryId}`)}>View delivery →</button> }] : []),
    ...(record.destination ? [{ label: record.type === "transfer_out" ? "Destination location" : "Destination", value: <span className="inline-flex items-start gap-1.5"><MapPin className="mt-0.5 size-3.5 shrink-0" />{record.destination}</span>, span: 2 as const }] : []),
    ...[
      ["Transfer reason", record.transferReason], ["Recipient phone", record.phone],
      ["Recipient position", record.recipientPosition], ["Driver", record.driverName],
      ["Driver phone", record.driverPhone], ["Vehicle registration", record.vehicleRegistration], ["Vehicle type", record.vehicleType],
    ].filter(([, value]) => value).map(([label, value]) => ({ label: label!, value })),
    ...(record.note ? [{ label: "Note", value: <span className="inline-flex items-start gap-1.5"><StickyNote className="mt-0.5 size-3.5 shrink-0" />{record.note}</span>, span: 2 as const }] : []),
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={record.reference}
        description={`${STOCK_OUT_TYPE_LABELS[record.type] ?? record.type} · issued ${formatDateTime(record.issuedAt)}`}
        backHref="/stock-out"
        backLabel="Back to stock out"
        badge={<StatusBadge status={record.transferStatus ?? record.status} label={record.transferStatus ? undefined : stockOutStatusLabels[record.status as StockOutStatus] ?? record.status} />}
        actions={(!record.transferStatus || (record.transferStatus === "DISPATCHED" && !record.destinationWarehouse)) && (
          <div className="flex gap-2">
            <PermissionGuard permission={PERMISSIONS.STOCK_OUT_UPDATE}>
              <Button variant="outline" size="sm" onClick={() => router.push(`/stock-out/${record.id}/edit`)}>
                <Pencil className="size-4" />
                Edit
              </Button>
            </PermissionGuard>
            {!record.transferStatus && <PermissionGuard permission={PERMISSIONS.STOCK_OUT_DELETE}>
              <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => void handleDelete()}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </PermissionGuard>}
          </div>
        )}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DetailSection title="Goods issued" description="What left stock, to whom and for how much">
            <DetailList columns={2} items={items} />
          </DetailSection>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpFromLine className="text-muted-foreground size-4" />
              Summary
            </CardTitle>
            <CardDescription>Recorded {formatDate(record.issuedAt)}</CardDescription>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={1}
              bordered
              items={[
                { label: "Units issued", value: <span className="tabular-nums">{formatQuantity(record.quantity, record.unit)}</span> },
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
