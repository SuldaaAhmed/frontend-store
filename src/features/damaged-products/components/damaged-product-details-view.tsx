"use client";

import { useRouter } from "next/navigation";
import { MapPin, StickyNote } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatQuantity } from "@/lib/formatters";
import { DAMAGED_CAUSE_LABELS, type DamagedCause } from "@/lib/constants";
import { useDamagedProduct } from "@/features/damaged-products/hooks/use-damaged-products";
import { DamagedProductActions } from "@/features/damaged-products/components/damaged-product-actions";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailSection title="Damage report" description="Recorded stock loss">
            <DetailList
              columns={2}
              items={[
                { label: "Product", value: <button type="button" className="hover:text-primary" onClick={() => router.push(`/products/${record.productId}`)}>{record.product?.name ?? "—"}</button> },
                { label: "Quantity", value: <span className="font-semibold text-destructive tabular-nums">{formatQuantity(record.quantity, record.unit)}</span> },
                { label: "Cause", value: DAMAGED_CAUSE_LABELS[record.cause as DamagedCause] ?? record.cause },
                { label: "Location", value: record.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{record.location}</span> : "—" },
                ...(record.sourceStoreName ? [{ label: "From store", value: record.sourceStoreName }] : []),
                ...(record.transferReference ? [{ label: "Transfer reference", value: record.transferReference }] : []),
                { label: "Reported by", value: record.reportedBy?.name ?? "—" },
                { label: "Reported at", value: formatDateTime(record.damagedAt ?? record.createdAt) },
                ...(record.note ? [{ label: "Note", value: <span className="inline-flex items-start gap-1.5"><StickyNote className="mt-0.5 size-3.5 shrink-0" />{record.note}</span>, span: 2 as const }] : []),
              ]}
            />
          </DetailSection>

          {!record.transferReceiptItemId && <DamagedProductActions key={record.updatedAt} record={record} onDone={() => router.refresh()} />}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Stock impact</CardTitle>
            <CardDescription>{record.transferReceiptItemId ? "Excluded from usable transfer receipts" : "Deducted from physical inventory"} · {formatQuantity(record.quantity, record.unit)}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
