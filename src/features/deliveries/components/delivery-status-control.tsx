"use client";

import * as React from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { DELIVERY_STATUS_FLOW, DELIVERY_STATUS_LABELS, type DeliveryStatus } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import { useUpdateDeliveryStatus } from "@/features/deliveries/hooks/use-deliveries";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { StatusBadge } from "@/components/shared/status-badge";

export interface DeliveryStatusControlProps {
  deliveryId: string;
  status: DeliveryStatus;
  className?: string;
  /** Called after a successful transition (e.g. to refresh the parent query). */
  onUpdated?: () => void;
}

const NEXT_LABELS: Record<DeliveryStatus, Partial<Record<DeliveryStatus, string>>> = {
  pending: { assigned: "Assign rider", cancelled: "Cancel delivery" },
  assigned: { in_transit: "Mark in transit", cancelled: "Cancel delivery" },
  in_transit: { delivered: "Mark delivered", failed: "Mark failed" },
  delivered: {},
  failed: { assigned: "Reassign", cancelled: "Cancel delivery" },
  cancelled: {},
};

/**
 * Workflow control for a delivery. Only shows transitions allowed by
 * `DELIVERY_STATUS_FLOW`; `failed` requires a reason.
 */
export function DeliveryStatusControl({ deliveryId, status, className, onUpdated }: DeliveryStatusControlProps) {
  const updateStatus = useUpdateDeliveryStatus();
  const [pendingTarget, setPendingTarget] = React.useState<DeliveryStatus | null>(null);
  const [note, setNote] = React.useState("");

  const allowed = DELIVERY_STATUS_FLOW[status] ?? [];
  const isTerminal = allowed.length === 0;
  const needsNote = pendingTarget === "failed";

  const run = async () => {
    if (!pendingTarget) return;
    const reason = needsNote ? note.trim() : undefined;
    if (needsNote && !reason) return;
    await updateStatus.mutateAsync({ id: deliveryId, input: { status: pendingTarget, note: reason || undefined } });
    setPendingTarget(null);
    setNote("");
    onUpdated?.();
  };

  if (isTerminal) {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <StatusBadge status={status} label={DELIVERY_STATUS_LABELS[status] ?? status} />
        <span className="text-muted-foreground text-xs">This delivery is closed — no further changes.</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3 rounded-lg border p-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} label={DELIVERY_STATUS_LABELS[status] ?? status} />
          <span className="text-muted-foreground text-xs">Choose the next step</span>
        </div>
        <PermissionGuard permission={PERMISSIONS.DELIVERY_UPDATE} fallback={<span className="text-muted-foreground text-xs">You cannot change delivery status.</span>}>
          <div className="flex flex-wrap gap-2">
            {allowed.map((next) => (
              <Button
                key={next}
                type="button"
                size="sm"
                variant={next === "delivered" ? "default" : next === "failed" || next === "cancelled" ? "outline" : "secondary"}
                onClick={() => setPendingTarget(next)}
                disabled={updateStatus.isPending}
              >
                {next === "delivered" ? <CheckCircle2 className="size-4" /> : next === "failed" || next === "cancelled" ? <XCircle className="size-4" /> : null}
                {NEXT_LABELS[status]?.[next] ?? `Mark ${next.replace("_", " ")}`}
              </Button>
            ))}
          </div>
        </PermissionGuard>
      </div>

      {pendingTarget && (
        <div className="bg-muted/40 space-y-2 rounded-lg p-3">
          {needsNote ? (
            <>
              <Label htmlFor="failed-reason" className="text-xs">
                Why did the delivery fail? <span className="text-destructive">*</span>
              </Label>
              <Textarea id="failed-reason" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Customer unavailable, wrong address, vehicle breakdown…" maxLength={500} />
            </>
          ) : (
            <>
              <Label htmlFor="status-note" className="text-xs">
                Note (optional)
              </Label>
              <Textarea id="status-note" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Add a note about this change…" maxLength={500} />
            </>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setPendingTarget(null)} disabled={updateStatus.isPending}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={() => void run()} disabled={updateStatus.isPending || (needsNote && !note.trim())}>
              {updateStatus.isPending && <Loader2 className="size-4 animate-spin" />}
              Confirm {pendingTarget.replace("_", " ")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
