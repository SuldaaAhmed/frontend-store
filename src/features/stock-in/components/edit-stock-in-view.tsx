"use client";

import { useRouter } from "next/navigation";

import { useStockInRecord } from "@/features/stock-in/hooks/use-stock-in";
import { StockInForm } from "@/features/stock-in/components/stock-in-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface EditStockInViewProps {
  recordId: string;
}

/** `/stock-in/[id]/edit` page body. */
export function EditStockInView({ recordId }: EditStockInViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useStockInRecord(recordId);

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-in record not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={`Edit ${record.reference}`}
        description="Update the quantity, cost or reference details."
        backHref={`/stock-in/${record.id}`}
        backLabel="Back to record"
      />
      <Card>
        <CardHeader>
          <CardTitle>Stock-in details</CardTitle>
          <CardDescription>Changing the quantity here does not adjust stock levels already applied.</CardDescription>
        </CardHeader>
        <CardContent>
          <StockInForm
            record={record}
            type={record.type}
            submitLabel="Save changes"
            onSuccess={() => {
              router.push(`/stock-in/${record.id}`);
              router.refresh();
            }}
            onCancel={() => router.push(`/stock-in/${record.id}`)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
