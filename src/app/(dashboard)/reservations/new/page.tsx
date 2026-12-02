import type { Metadata } from "next";

import { NewReservationView } from "@/features/reservations/components/new-reservation-view";

export const metadata: Metadata = { title: "New reservation" };

export default async function NewReservationPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; customerId?: string }>;
}) {
  const { productId, customerId } = await searchParams;
  return <NewReservationView defaultProductId={productId} defaultCustomerId={customerId} />;
}
