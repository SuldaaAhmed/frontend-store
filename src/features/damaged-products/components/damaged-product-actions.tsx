"use client";

import { useState } from "react";
import type { DamagedProduct } from "../types/damaged-product.types";
import { useCorrectDamage } from "../hooks/use-damaged-products";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DamagedProductActions({ record, onDone }: { record: DamagedProduct; onDone?: () => void }) {
  const correction = useCorrectDamage();
  const [value, setValue] = useState(String(record.quantity));
  const delta = Number(value) - record.quantity;
  return (
    <PermissionGuard permission={PERMISSIONS.DAMAGED_PRODUCT_UPDATE}>
      <form className="space-y-3 rounded-lg border p-4" onSubmit={event => {
        event.preventDefault();
        correction.mutate({ id: record.id, input: { updatedAt:record.updatedAt, quantity: Number(value) } }, { onSuccess: onDone });
      }}>
        <label htmlFor="correct-damage">Correct total damaged quantity</label>
        <Input id="correct-damage" type="number" min={1} step={1} required value={value} onChange={event => setValue(event.target.value)} />
        <p>Stock change on save — {delta > 0 ? "deduct" : "restore"} {Math.abs(delta)} {record.unit}. Existing movements remain in history.</p>
        <Button disabled={!delta || correction.isPending}>Save correction</Button>
      </form>
    </PermissionGuard>
  );
}
