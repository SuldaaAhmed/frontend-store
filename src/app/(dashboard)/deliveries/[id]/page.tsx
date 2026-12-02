import type { Metadata } from "next";

import { DeliveryDetailsView } from "@/features/deliveries/components/delivery-details-view";

export const metadata: Metadata = { title: "Delivery" };

export default async function DeliveryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DeliveryDetailsView deliveryId={id} />;
}
