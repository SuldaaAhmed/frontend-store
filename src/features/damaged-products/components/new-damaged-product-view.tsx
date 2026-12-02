"use client";

import { useRouter } from "next/navigation";

import { DamagedProductForm } from "@/features/damaged-products/components/damaged-product-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewDamagedProductViewProps {
  defaultProductId?: string;
}

/** `/damaged-products/new` page body. */
export function NewDamagedProductView({ defaultProductId }: NewDamagedProductViewProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Report damaged goods"
        description="Record broken, expired or spoiled stock. A reviewer approves before inventory is written down."
        backHref="/damaged-products"
        backLabel="Back to damaged products"
      />
      <Card>
        <CardHeader>
          <CardTitle>Damage report</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <DamagedProductForm
            defaultProductId={defaultProductId}
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/damaged-products/${id}` : "/damaged-products");
              router.refresh();
            }}
            onCancel={() => router.push("/damaged-products")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
