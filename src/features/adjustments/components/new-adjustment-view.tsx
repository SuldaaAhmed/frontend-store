"use client";

import { useRouter } from "next/navigation";

import { AdjustmentForm } from "@/features/adjustments/components/adjustment-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewAdjustmentViewProps {
  defaultProductId?: string;
}

/** `/adjustments/new` page body. */
export function NewAdjustmentView({ defaultProductId }: NewAdjustmentViewProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Request adjustment"
        description="Correct stock when the physical count differs from the system. A reviewer must approve before stock changes."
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
