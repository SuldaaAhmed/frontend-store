"use client";

import { StockEdit } from "@/components/shared/stock-edit";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { PERMISSIONS } from "@/lib/permissions";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { useRouter } from "next/navigation";
import { CalendarClock, Package, StickyNote, User } from "lucide-react";

import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { RESERVATION_STATUS_LABELS, type ReservationStatus } from "@/lib/constants";
import { useReservation } from "@/features/reservations/hooks/use-reservations";
import { ReservationActions } from "@/features/reservations/components/reservation-actions";
import { ReservationExpiry } from "@/features/reservations/components/reservation-table";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ReservationDetailsViewProps {
  reservationId: string;
}

/** `/reservations/[id]` page body. */
export function ReservationDetailsView({ reservationId }: ReservationDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useReservation(reservationId);

  if (isLoading) return <PageLoader label="Loading reservation…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Reservation not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      {!!record.shortages?.length && (
        <section role="alert" className="rounded-lg border border-destructive p-4 text-destructive">
          <strong>Stock shortage · Fulfilment blocked</strong>
          {record.shortages.map(item => (
            <p key={item.productId}>{item.name} — {item.currentQuantity} on hand, {item.reservedQuantity} reserved.
              Total shortage across active reservations is {item.shortage} {item.unit}.</p>
          ))}
          <p>An authorized user must restore stock or resolve the affected reservations. No quantities were changed automatically.</p>
        </section>
      )}
      <PageHeader
        title={record.reference}
        description={`${record.items.map(i => i.product.name).join(", ")} reserved for ${record.customer?.name ?? "customer"}`}
        backHref="/reservations"
        backLabel="Back to reservations"
        badge={<StatusBadge status={record.status} label={RESERVATION_STATUS_LABELS[record.status as ReservationStatus] ?? record.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Reservation" description="What is held, for whom, and until when">
            <DetailList
              columns={2}
              items={[
                ...record.items.map(i => ({ label: i.product.name, value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${i.productId}`)}>{formatQuantity(i.quantity, i.product.unit)}</button> })),
                { label: "Customer", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/customers/${record.customerId}`)}>{record.customer?.name ?? "—"}</button> },
                { label: "Reserved at", value: formatDateTime(record.reservedAt) },
                { label: "Expires", value: <ReservationExpiry record={record} /> },
                ...(record.approvedBy?.name ? [{ label: "Approved by", value: `${record.approvedBy.name}${record.approvedAt ? ` · ${formatDate(record.approvedAt)}` : ""}` }] : []),
                ...(record.fulfilledAt ? [{ label: "Fulfilled at", value: formatDateTime(record.fulfilledAt) }] : []),
                ...(record.cancellationReason ? [{ label: "Reason", value: record.cancellationReason, span: 2 as const }] : []),
                ...(record.note ? [{ label: "Note", value: record.note, span: 2 as const }] : []),
              ]}
            />
          </DetailSection>

          <PermissionGuard permission={PERMISSIONS.RESERVATION_UPDATE}>
            {record.status === "active" && <details><summary className="cursor-pointer text-primary">Edit reservation</summary>
              <StockEdit reservation key={record.updatedAt} path={API_ENDPOINTS.RESERVATIONS.DETAIL(record.id)}
                updatedAt={record.updatedAt} customerId={record.customerId} customerName={record.customer?.name}
                lines={record.items.map(i=>({...i,name:i.product.name}))} done={()=>router.refresh()} />
            </details>}
            {record.stockOutId && <button className="text-primary" onClick={()=>router.push("/stock-out/"+record.stockOutId+"/edit")}>Edit completed reservation and stock out</button>}
          </PermissionGuard>
          <ReservationActions reservation={record} onDone={() => router.refresh()} />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
            <CardDescription>Lifecycle of this reservation</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <Package className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="block font-medium">Reserved</span>
                  <span className="text-muted-foreground text-xs">{formatDateTime(record.reservedAt)}</span>
                </span>
              </li>
              {record.approvedAt && (
                <li className="flex items-start gap-2">
                  <User className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="block font-medium">Approved</span>
                    <span className="text-muted-foreground text-xs">{formatDateTime(record.approvedAt)} · {record.approvedBy?.name ?? ""}</span>
                  </span>
                </li>
              )}
              {record.fulfilledAt && (
                <li className="flex items-start gap-2">
                  <CalendarClock className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="block font-medium">Fulfilled</span>
                    <span className="text-muted-foreground text-xs">{formatDateTime(record.fulfilledAt)}</span>
                  </span>
                </li>
              )}
              {(record.status === "cancelled") && (
                <li className="flex items-start gap-2">
                  <StickyNote className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="block font-medium capitalize">{record.status}</span>
                    <span className="text-muted-foreground text-xs">{record.cancellationReason ?? "See activity history for cancellation details"}</span>
                  </span>
                </li>
              )}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
