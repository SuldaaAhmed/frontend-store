"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useConfirm } from "@/hooks/use-confirm";
import type { Adjustment } from "../types/adjustment.types";
import { useApproveAdjustment, useCancelAdjustment, useUpdateAdjustment } from "../hooks/use-adjustments";

export function AdjustmentActions({ adjustment, onDone }: { adjustment: Adjustment; onDone?: () => void }) {
  const [editing, setEditing] = useState(false);
  const approve = useApproveAdjustment();
  const cancel = useCancelAdjustment();
  const update = useUpdateAdjustment();
  const { confirm, dialog } = useConfirm();
  if (adjustment.status !== "draft") return null;
  const { id, updatedAt, items, reason, type } = adjustment;
  const busy = approve.isPending || cancel.isPending || update.isPending;
  const decide = (apply: boolean) => confirm({
    title: apply ? "Apply this " + type + "?" : "Cancel this draft?",
    description: apply ? items.map(i => i.product.name + " " + (type === "increase" ? "+" : "-") + i.quantity + " " + i.product.unit).join(", ") : "Inventory will remain unchanged.",
    confirmText: apply ? "Approve adjustment" : "Cancel draft",
    onConfirm: async () => { await (apply ? approve : cancel).mutateAsync({ id, updatedAt }); onDone?.(); },
  });
  return (
    <div className="flex flex-wrap gap-3">
      <PermissionGuard permission={PERMISSIONS.ADJUSTMENT_UPDATE}>
        <Button variant="outline" disabled={busy} onClick={() => setEditing(!editing)}>{editing ? "Discard edits" : "Edit draft"}</Button>
        {!editing && <Button variant="outline" disabled={busy} onClick={() => void decide(false)}>Cancel draft</Button>}
        {editing && <form className="w-full space-y-3" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          update.mutate({ id, input: {
            updatedAt, reason, note: String(data.get("note") ?? ""),
            items: items.map(i => ({ productId: i.productId, quantity: Number(data.get(i.productId)), note: i.note })),
          } }, { onSuccess: () => { setEditing(false); onDone?.(); } });
        }}>
          {items.map(i => <label key={i.productId}>{i.product.name} ({type} by)
            <Input type="number" required min={1} step={1} name={i.productId} defaultValue={i.quantity} />
          </label>)}
          <label>Note<Input name="note" defaultValue={adjustment.note ?? ""} /></label>
          <Button disabled={busy}>Save draft</Button>
        </form>}
      </PermissionGuard>
      {!editing && <PermissionGuard permission={PERMISSIONS.ADJUSTMENT_APPROVE}>
        <Button disabled={busy} onClick={() => void decide(true)}>Approve adjustment</Button>
      </PermissionGuard>}
      {dialog}
    </div>
  );
}
