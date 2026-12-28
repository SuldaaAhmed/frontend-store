"use client";

import { StockProductLines } from "@/components/shared/stock-product-lines";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import { StockInTypeBadge } from "@/features/stock-in/components/stock-in-table";
import { useStockInRecord } from "@/features/stock-in/hooks/use-stock-in";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Button } from "@/components/ui/button";

export function StockInDetailsView({ recordId }: { recordId: string }) {
  const { data: record, isLoading, error, refetch } = useStockInRecord(recordId);

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-in record unavailable" onRetry={() => void refetch()} />;
  }

  const metadata = [
    { label: "Supplier", value: record.supplierName },
    { label: "Invoice", value: record.invoiceNumber },
    { label: "Customer", value: record.customer?.fullName },
    { label: "Return reason", value: record.type === "CUSTOMER_RETURN" ? record.items[0]?.note : undefined },
    { label: "To warehouse", value: record.manualTransfer ? "Main Warehouse" : undefined },
    { label: "Source store", value: record.sourceStoreName },
    { label: "Contact person", value: record.driverName ? null : record.contactPerson },
    { label: "Phone", value: record.driverName ? null : record.phone },
    { label: "Dispatch reference", value: record.dispatchReference },
    { label: "Transfer reference", value: record.transferReference },
    { label: "Note", value: record.note },
  ].filter(({ value }) => Boolean(value));

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader title={record.referenceNumber} backHref="/stock-in" backLabel="Back to stock in"
        badge={<StatusBadge status="completed" label="Completed" />}
        actions={!record.dispatchedTransferId && !record.items.some(i=>i.damagedQuantity || i.missingQuantity) && (
          <PermissionGuard permission={PERMISSIONS.STOCK_IN_UPDATE}>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/stock-in/${record.id}/edit`}><Pencil className="size-4" />Edit</Link>
            </Button>
          </PermissionGuard>
        )}
      />

      <DetailSection title="Receipt details">
        <DetailList columns={2} items={[
          { label: "Type", value: <StockInTypeBadge type={record.type} /> },
          { label: "Receipt date", value: formatDateTime(record.date) },
          { label: "Received by", value: record.receivedBy?.name ?? "—" },
          ...(record.verifiedBy?.name ? [{ label: "Verified by", value: record.verifiedBy.name }] : []),
          ...metadata,
        ]} />
      </DetailSection>

      {record.driverName && (
        <>
          <DetailSection title="Sender information">
            <DetailList columns={2} items={[
              { label: "Sender name", value: record.contactPerson },
              { label: "Sender phone", value: record.phone },
              { label: "Position", value: record.senderPosition },
            ].filter(item => Boolean(item.value))} />
          </DetailSection>
          <DetailSection title="Driver & vehicle">
            <DetailList columns={2} items={[
              { label: "Driver name", value: record.driverName },
              { label: "Driver phone", value: record.driverPhone },
              { label: "Truck number", value: record.vehicleRegistration },
              { label: "Vehicle type", value: record.vehicleType },
            ].filter(item => Boolean(item.value))} />
          </DetailSection>
        </>
      )}

      <DetailSection title="Products received">
        <StockProductLines lines={record.items.map(item => ({
          ...item,
          quantity: item.receivedQuantity,
          note: [
            item.expectedQuantity != null && "Expected " + formatQuantity(item.expectedQuantity, item.product.unit),
            (record.dispatchedTransferId || record.manualTransfer) && "Damaged " + (item.damagedQuantity ?? 0),
            (record.dispatchedTransferId || record.manualTransfer) && "Missing " + (item.missingQuantity ?? 0),
            record.type !== "CUSTOMER_RETURN" && item.note,
          ].filter(Boolean).join(" · "),
        }))} />
      </DetailSection>
    </div>
  );
}
