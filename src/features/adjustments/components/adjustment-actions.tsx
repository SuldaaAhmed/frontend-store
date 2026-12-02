"use client";

import * as React from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatQuantity } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Adjustment } from "@/features/adjustments/types/adjustment.types";
import { useApproveAdjustment, useRejectAdjustment } from "@/features/adjustments/hooks/use-adjustments";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface AdjustmentActionsProps {
  adjustment: Adjustment;
  onDone?: () => void;
  className?: string;
}

/** Approve (applies the correction) / reject panel for a pending adjustment. */
export function AdjustmentActions({ adjustment, onDone, className }: AdjustmentActionsProps) {
  const approve = useApproveAdjustment();
  const reject = useRejectAdjustment();
  const [note, setNote] = React.useState("");

  if (adjustment.status !== "pending") {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <Badge variant={adjustment.status === "approved" ? "success" : "destructive"}>
          {adjustment.status === "approved" ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
          {adjustment.status === "approved" ? "Approved" : "Rejected"}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {adjustment.reviewedBy?.name ?? "A reviewer"}
          {adjustment.reviewedAt ? ` · ${new Date(adjustment.reviewedAt).toLocaleString()}` : ""}
        </span>
      </div>
    );
  }

  const projected =
    adjustment.type === "increase"
      ? `${adjustment.previousQuantity + adjustment.quantity}`
      : adjustment.type === "decrease"
        ? `${Math.max(0, adjustment.previousQuantity - adjustment.quantity)}`
        : `${adjustment.quantity}`;

  const run = async (action: "approve" | "reject") => {
    const input = note.trim() ? { note: note.trim() } : undefined;
    if (action === "approve") await approve.mutateAsync({ id: adjustment.id, input });
    else await reject.mutateAsync({ id: adjustment.id, input });
    setNote("");
    onDone?.();
  };

  const busy = approve.isPending || reject.isPending;

  return (
    <div className={cn("space-y-3 rounded-lg border p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Review correction</h3>
          <p className="text-muted-foreground text-xs">
            Approving sets stock to <strong className="text-foreground">{formatQuantity(Number(projected), adjustment.unit)}</strong> (from {formatQuantity(adjustment.previousQuantity, adjustment.unit)}).
          </p>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="adjustment-note" className="text-xs">
          Review note (optional)
        </Label>
        <Textarea id="adjustment-note" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Verified against physical count…" maxLength={500} />
      </div>
      <PermissionGuard permission={[PERMISSIONS.ADJUSTMENT_APPROVE, PERMISSIONS.ADJUSTMENT_REJECT]} fallback={<p className="text-muted-foreground text-xs">You do not have permission to review adjustments.</p>}>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
          <Button type="button" variant="outline" size="sm" onClick={() => void run("reject")} disabled={busy} className="text-destructive hover:bg-destructive/10">
            {reject.isPending ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
            Reject
          </Button>
          <Button type="button" size="sm" onClick={() => void run("approve")} disabled={busy}>
            {approve.isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            Approve & apply
          </Button>
        </div>
      </PermissionGuard>
    </div>
  );
}
