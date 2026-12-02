"use client";

import { useRouter } from "next/navigation";

import { DELIVERY_STATUS_LABELS, type DeliveryStatus } from "@/lib/constants";
import { useDelivery, useDeliveries } from "@/features/deliveries/hooks/use-deliveries";
import { DeliveryDetails } from "@/features/deliveries/components/delivery-details";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";

export interface DeliveryDetailsViewProps {
  deliveryId: string;
}

/** `/deliveries/[id]` page body. */
export function DeliveryDetailsView({ deliveryId }: DeliveryDetailsViewProps) {
  const router = useRouter();
  const { data: delivery, isLoading, error, refetch } = useDelivery(deliveryId);
  // Keep the list cache warm so status changes reflect everywhere immediately.
  useDeliveries({ limit: 1 }, false);

  if (isLoading) return <PageLoader label="Loading delivery…" />;
  if (error || !delivery) {
    return <ErrorState error={error} title="Delivery not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title={delivery.reference}
        description={`${delivery.customer.name} · scheduled ${new Date(delivery.scheduledAt).toLocaleString()}`}
        backHref="/deliveries"
        backLabel="Back to deliveries"
        badge={<StatusBadge status={delivery.status} label={DELIVERY_STATUS_LABELS[delivery.status as DeliveryStatus] ?? delivery.status} />}
      />
      <DeliveryDetails delivery={delivery} onUpdated={() => router.refresh()} />
    </div>
  );
}
