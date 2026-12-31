"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { AdjustmentForm } from "@/features/adjustments/components/adjustment-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewAdjustmentViewProps {
  defaultProductId?: string;
}

/** `/adjustments/new` page body. */
export function NewAdjustmentView({ defaultProductId }: NewAdjustmentViewProps) {
  const router = useFormNavigation();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Request adjustment"
        description="Request an increase or decrease by a specific quantity. Approval applies the change."
        backHref="/adjustments"
        backLabel="Back to adjustments"
      />
      <Card>
        <CardHeader>
          <CardTitle>Adjustment details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <AdjustmentForm
            defaultProductId={defaultProductId}
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/adjustments/${id}` : "/adjustments");
              router.refresh();
            }}
            onCancel={() => router.push("/adjustments")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
