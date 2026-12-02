"use client";

import { useRouter } from "next/navigation";
import { MapPin, StickyNote } from "lucide-react";

import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DAMAGED_CAUSE_LABELS, DAMAGED_STATUS_LABELS, DISPOSAL_METHOD_LABELS, type DamagedCause, type DamagedStatus, type DisposalMethod } from "@/lib/constants";
import { useDamagedProduct } from "@/features/damaged-products/hooks/use-damaged-products";
import { DamagedProductActions } from "@/features/damaged-products/components/damaged-product-actions";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface DamagedProductDetailsViewProps {
  recordId: string;
}

/** `/damaged-products/[id]` page body. */
export function DamagedProductDetailsView({ recordId }: DamagedProductDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useDamagedProduct(recordId);

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Damage report not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={record.reference}
        description={`${record.product?.name ?? "Product"} · ${DAMAGED_CAUSE_LABELS[record.cause as DamagedCause] ?? record.cause}`}
        backHref="/damaged-products"
        backLabel="Back to damaged products"
        badge={<StatusBadge status={record.status} label={DAMAGED_STATUS_LABELS[record.status as DamagedStatus] ?? record.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Damage report" description="What was damaged, where, and what it cost">
            <DetailList
              columns={2}
              items={[
                { label: "Product", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${record.productId}`)}>{record.product?.name ?? "—"}</button> },
                { label: "Quantity", value: <span className="font-semibold text-destructive tabular-nums">{formatQuantity(record.quantity, record.unit)}</span> },
                { label: "Cause", value: DAMAGED_CAUSE_LABELS[record.cause as DamagedCause] ?? record.cause },
                { label: "Location", value: record.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{record.location}</span> : "—" },
                { label: "Reported by", value: record.reportedBy?.name ?? "—" },
                { label: "Reported at", value: formatDateTime(record.createdAt) },
                ...(record.note ? [{ label: "Note", value: <span className="inline-flex items-start gap-1.5"><StickyNote className="mt-0.5 size-3.5 shrink-0" />{record.note}</span>, span: 2 as const }] : []),
              ]}
            />
          </DetailSection>

          <DamagedProductActions record={record} onDone={() => router.refresh()} />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Review</CardTitle>
            <CardDescription>
              <StatusBadge status={record.status} label={DAMAGED_STATUS_LABELS[record.status as DamagedStatus] ?? record.status} />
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
                { label: "Disposal method", value: record.disposalMethod ? DISPOSAL_METHOD_LABELS[record.disposalMethod as DisposalMethod] : "—" },
                { label: "Disposed at", value: record.disposedAt ? formatDate(record.disposedAt) : "—" },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
