import type { Metadata } from "next";

import { ReservationDetailsView } from "@/features/reservations/components/reservation-details-view";

export const metadata: Metadata = { title: "Reservation" };

export default async function ReservationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReservationDetailsView reservationId={id} />;
}
