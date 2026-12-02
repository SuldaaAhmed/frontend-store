"use client";

import { useRouter } from "next/navigation";
import { StickyNote, User } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { ADJUSTMENT_REASON_LABELS, ADJUSTMENT_STATUS_LABELS, type AdjustmentReason, type AdjustmentStatus } from "@/lib/constants";
import { useAdjustment } from "@/features/adjustments/hooks/use-adjustments";
import { AdjustmentTypeBadge } from "@/features/adjustments/components/adjustment-table";
import { AdjustmentActions } from "@/features/adjustments/components/adjustment-actions";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface AdjustmentDetailsViewProps {
  adjustmentId: string;
}

/** `/adjustments/[id]` page body. */
export function AdjustmentDetailsView({ adjustmentId }: AdjustmentDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useAdjustment(adjustmentId);

  if (isLoading) return <PageLoader label="Loading adjustment…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Adjustment not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={record.reference}
        description={`${ADJUSTMENT_REASON_LABELS[record.reason as AdjustmentReason] ?? record.reason} · requested ${formatDateTime(record.createdAt)}`}
        backHref="/adjustments"
        backLabel="Back to adjustments"
        badge={<StatusBadge status={record.status} label={ADJUSTMENT_STATUS_LABELS[record.status as AdjustmentStatus] ?? record.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Correction" description="What changes when this is approved">
            <DetailList
              columns={3}
              items={[
                { label: "Product", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${record.productId}`)}>{record.product?.name ?? "—"}</button>, span: 2 },
                { label: "Type", value: <AdjustmentTypeBadge type={record.type} /> },
                { label: "Current stock", value: <span className="tabular-nums">{formatQuantity(record.previousQuantity, record.unit)}</span> },
                { label: "Change", value: <span className="font-semibold tabular-nums">{record.type === "increase" ? "+" : record.type === "decrease" ? "−" : "→ "}{formatQuantity(record.quantity, record.unit)}</span> },
                { label: "After approval", value: <span className="font-semibold text-primary tabular-nums">{formatQuantity(record.newQuantity, record.unit)}</span> },
                { label: "Reason", value: ADJUSTMENT_REASON_LABELS[record.reason as AdjustmentReason] ?? record.reason },
                { label: "Requested by", value: <span className="inline-flex items-center gap-1.5"><User className="size-3.5" />{record.requestedBy?.name ?? "—"}</span> },
                { label: "Requested at", value: formatDateTime(record.createdAt) },
                ...(record.note ? [{ label: "Note", value: <span className="inline-flex items-start gap-1.5"><StickyNote className="mt-0.5 size-3.5 shrink-0" />{record.note}</span>, span: 3 as const }] : []),
              ]}
            />
          </DetailSection>

          <AdjustmentActions adjustment={record} onDone={() => router.refresh()} />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Review</CardTitle>
            <CardDescription>
              <StatusBadge status={record.status} label={ADJUSTMENT_STATUS_LABELS[record.status as AdjustmentStatus] ?? record.status} />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DetailList
              columns={1}
              bordered
              items={[
                { label: "Reviewed by", value: record.reviewedBy?.name ?? "—" },
                { label: "Reviewed at", value: record.reviewedAt ? formatDateTime(record.reviewedAt) : "—" },
                { label: "Review note", value: record.reviewNote ?? "—" },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
