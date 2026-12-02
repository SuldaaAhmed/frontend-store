"use client";

import { useInventoryDetail } from "@/features/inventory/hooks/use-inventory";
import { InventoryDetails } from "@/features/inventory/components/inventory-details";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StockStatusBadge } from "@/components/shared/status-badge";

export interface InventoryDetailsViewProps {
  productId: string;
}

/** `/inventory/[productId]` page body. */
export function InventoryDetailsView({ productId }: InventoryDetailsViewProps) {
  const { data, isLoading, error, refetch } = useInventoryDetail(productId);

  if (isLoading) return <PageLoader label="Loading inventory…" />;
  if (error || !data) {
    return (
      <ErrorState
        error={error}
        title="Inventory item not found"
        message="This product may have been deleted, or you do not have access to it."
        onRetry={() => void refetch()}
      />
    );
  }

  const { item } = data;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        title={item.name}
        description={item.category ?? "Uncategorised"}
        backHref="/inventory"
        backLabel="Back to inventory"
        badge={<StockStatusBadge quantity={item.quantity} minStockLevel={item.minStockLevel} />}
      />
      <InventoryDetails detail={data} />
    </div>
  );
}
