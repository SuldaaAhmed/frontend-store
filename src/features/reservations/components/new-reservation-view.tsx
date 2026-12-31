"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { ReservationForm } from "@/features/reservations/components/reservation-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface NewReservationViewProps {
  defaultProductId?: string;
  defaultCustomerId?: string;
}

/** `/reservations/new` page body. */
export function NewReservationView({ defaultProductId, defaultCustomerId }: NewReservationViewProps) {
  const router = useFormNavigation();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="New reservation"
        description="Hold stock for a customer so it is not issued elsewhere."
        backHref="/reservations"
        backLabel="Back to reservations"
      />
      <Card>
        <CardHeader>
          <CardTitle>Reservation details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReservationForm
            defaultProductId={defaultProductId}
            defaultCustomerId={defaultCustomerId}
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/reservations/${id}` : "/reservations");
              router.refresh();
            }}
            onCancel={() => router.push("/reservations")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
