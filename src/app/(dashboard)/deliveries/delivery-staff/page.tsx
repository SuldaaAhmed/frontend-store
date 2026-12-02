import type { Metadata } from "next";

import { DeliveryStaffView } from "@/features/deliveries/components/delivery-staff-view";

export const metadata: Metadata = { title: "Delivery staff" };

export default async function DeliveryStaffPage({
  searchParams,
}: {
  searchParams: Promise<{ staffId?: string }>;
}) {
  const { staffId } = await searchParams;
  return <DeliveryStaffView staffId={staffId} />;
}
