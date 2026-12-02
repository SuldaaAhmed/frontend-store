"use client";

import * as React from "react";
import { CheckCircle2, Loader2, PackageCheck, Trash2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { PERMISSIONS, type Permission } from "@/lib/permissions";
import type { Reservation } from "@/features/reservations/types/reservation.types";
import { useReservationAction, type ReservationAction } from "@/features/reservations/hooks/use-reservations";
import { useConfirm } from "@/hooks/use-confirm";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface ReservationActionsProps {
  reservation: Reservation;
  onDone?: () => void;
  className?: string;
}

type Step = { action: ReservationAction; label: string; description: string; variant: "default" | "outline" | "secondary"; tone?: "success" | "destructive"; permission: Permission };

const STEPS: Record<Reservation["status"], Step[]> = {
  pending: [
    { action: "approve", label: "Approve", description: "Hold this stock for the customer until the expiry date.", variant: "default", tone: "success", permission: PERMISSIONS.RESERVATION_APPROVE },
    { action: "reject", label: "Reject", description: "Decline the request and release the stock.", variant: "outline", tone: "destructive", permission: PERMISSIONS.RESERVATION_REJECT },
    { action: "cancel", label: "Cancel", description: "Withdraw the reservation.", variant: "outline", tone: "destructive", permission: PERMISSIONS.RESERVATION_CANCEL },
  ],
  approved: [
    { action: "fulfill", label: "Fulfil", description: "Hand the stock over — this deducts it from inventory.", variant: "default", tone: "success", permission: PERMISSIONS.RESERVATION_FULFILL },
    { action: "cancel", label: "Cancel", description: "Release the reserved stock back to general inventory.", variant: "outline", tone: "destructive", permission: PERMISSIONS.RESERVATION_CANCEL },
  ],
  fulfilled: [],
  cancelled: [],
  rejected: [],
  expired: [],
};

const ICONS: Record<ReservationAction, React.ComponentType<{ className?: string }>> = {
  approve: CheckCircle2,
  reject: XCircle,
  fulfill: PackageCheck,
  cancel: Trash2,
};

/** Approve / reject / fulfil / cancel workflow for a reservation. */
export function ReservationActions({ reservation, onDone, className }: ReservationActionsProps) {
  const [pending, setPending] = React.useState<Step | null>(null);
  const [note, setNote] = React.useState("");
  const approve = useReservationAction("approve");
  const reject = useReservationAction("reject");
  const fulfill = useReservationAction("fulfill");
  const cancel = useReservationAction("cancel");
  const { confirm, dialog } = useConfirm();

  const mutations = { approve, reject, fulfill, cancel };
  const steps = STEPS[reservation.status] ?? [];

  const run = async (step: Step) => {
    const input = note.trim() ? { note: note.trim() } : undefined;
    const go = () => mutations[step.action].mutateAsync({ id: reservation.id, input });
    if (step.action === "fulfill") {
      const ok = await confirm({
        title: `Fulfil ${reservation.reference}?`,
        description: `${reservation.quantity} ${reservation.unit ?? "unit(s)"} of ${reservation.product?.name ?? "the product"} will be deducted from inventory.`,
        confirmText: "Fulfil reservation",
        onConfirm: () => go().then(() => undefined),
      });
      if (!ok) return;
    } else {
      await go();
    }
    setPending(null);
    setNote("");
    onDone?.();
  };

  if (steps.length === 0) {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <Badge variant="outline">{reservation.status}</Badge>
        <span className="text-muted-foreground text-xs">This reservation is closed.</span>
      </div>
    );
  }

  const busy = Object.values(mutations).some((mutation) => mutation.isPending);

  return (
    <div className={cn("space-y-3 rounded-lg border p-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground mr-auto text-xs">Next step</span>
        {steps.map((step) => {
          const Icon = ICONS[step.action];
          return (
            <PermissionGuard key={step.action} permission={step.permission}>
              <Button
                type="button"
                size="sm"
                variant={step.variant}
                onClick={() => setPending(step)}
                disabled={busy}
                className={cn(step.tone === "destructive" && step.variant === "outline" && "text-destructive hover:bg-destructive/10", step.tone === "success" && step.variant === "outline" && "text-success hover:bg-success/10")}
              >
                <Icon className="size-4" />
                {step.label}
              </Button>
            </PermissionGuard>
          );
        })}
      </div>

      {pending && (
        <div className="bg-muted/40 space-y-2 rounded-lg p-3">
          <p className="text-sm">{pending.description}</p>
          <Label htmlFor="reservation-note" className="text-xs">
            Note (optional)
          </Label>
          <Textarea id="reservation-note" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Reason, reference, instructions…" maxLength={500} />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setPending(null)} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={() => void run(pending)} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              Confirm {pending.label.toLowerCase()}
            </Button>
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}
