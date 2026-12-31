"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { StockOutForm } from "@/features/stock-out/components/stock-out-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewStockOutViewProps {
  defaultProductId?: string;
  defaultCustomerId?: string;
  defaultType?: "credit_sale" | "cash_sale" | "sample" | "transfer_out" | "delivery";
}

/** `/stock-out/new` page body — type switcher + form. */
export function NewStockOutView({ defaultProductId, defaultCustomerId, defaultType }: NewStockOutViewProps) {
  const router = useFormNavigation();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title="Issue stock"
        description="Record goods leaving inventory: sales, samples, transfers and deliveries."
        backHref="/stock-out"
        backLabel="Back to stock out"
      />
      <Card>
        <CardHeader>
          <CardTitle>Stock-out details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <StockOutForm
            type={defaultType}
            defaultProductId={defaultProductId}
            defaultCustomerId={defaultCustomerId}
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/stock-out/${id}` : "/stock-out");
              router.refresh();
            }}
            onCancel={() => router.push("/stock-out")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
