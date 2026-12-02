"use client";

import { useRouter } from "next/navigation";

import { StockInForm } from "@/features/stock-in/components/stock-in-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewStockInViewProps {
  defaultProductId?: string;
  defaultType?: "purchase" | "opening_balance" | "customer_return" | "transfer_in";
}

/** `/stock-in/new` page body — type switcher + form. */
export function NewStockInView({ defaultProductId, defaultType }: NewStockInViewProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title="Record stock in"
        description="Receive goods from a supplier, a customer return, an opening balance or a transfer."
        backHref="/stock-in"
        backLabel="Back to stock in"
      />
      <Card>
        <CardHeader>
          <CardTitle>Stock-in details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <StockInForm
            type={defaultType}
            defaultProductId={defaultProductId}
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/stock-in/${id}` : "/stock-in");
              router.refresh();
            }}
            onCancel={() => router.push("/stock-in")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
