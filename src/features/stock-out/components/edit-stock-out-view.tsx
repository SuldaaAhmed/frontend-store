"use client";

import { StockEdit } from "@/components/shared/stock-edit";
import { SalesDetailsEdit } from "./sales-details-edit";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useStockOutRecord } from "@/features/stock-out/hooks/use-stock-out";
import { StockOutForm } from "@/features/stock-out/components/stock-out-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface EditStockOutViewProps {
  recordId: string;
}

/** `/stock-out/[id]/edit` page body. */
export function EditStockOutView({ recordId }: EditStockOutViewProps) {
  const router = useFormNavigation();
  const { data: record, isLoading, error, refetch } = useStockOutRecord(recordId);

  if (isLoading) return <PageLoader label="Loading record…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Stock-out record not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={`Edit ${record.reference}`}
        description="Save corrections and notes separately."
        backHref={`/stock-out/${record.id}`}
        backLabel="Back to record"
      />
      {["credit_sale", "cash_sale", "delivery"].includes(record.type) && (
        <SalesDetailsEdit key={`sales-${record.id}`} record={record} done={() => router.push("/stock-out/" + record.id)} />
      )}
      {!!record.items?.length && <StockEdit key={`stock-${record.id}`}
        updatedAt={record.updatedAt} path={API_ENDPOINTS.STOCK_OUT.DETAIL(record.id) + "/edit"}
        customerId={record.customerId} customerName={record.customer?.name}
        lines={record.items.map(i => ({id:i.id, productId:i.productId, name:i.product?.name ?? i.productId, quantity:i.quantity, ...(["credit_sale", "cash_sale", "delivery"].includes(record.type) ? { bonusQuantity: i.bonusQuantity ?? 0, bonusReason: i.bonusReason ?? null } : {})}))}
        done={() => router.push("/stock-out/" + record.id)} />}
      {!record.transferStatus && <Card>
        <CardHeader>
          <CardTitle>Stock-out details</CardTitle>
          <CardDescription>Use this section for notes and recipient details only.</CardDescription>
        </CardHeader>
        <CardContent>
          <StockOutForm
            record={record}
            type={record.type}
            submitLabel="Save changes"
            onSuccess={() => {
              router.push(`/stock-out/${record.id}`);
              router.refresh();
            }}
            onCancel={() => router.push(`/stock-out/${record.id}`)}
          />
        </CardContent>
      </Card>}
    </div>
  );
}
