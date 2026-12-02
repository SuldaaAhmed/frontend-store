"use client";

import * as React from "react";
import { CheckCircle2, Loader2, PackageX, Trash2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { DISPOSAL_METHOD_LABELS, type DisposalMethod } from "@/lib/constants";
import { PERMISSIONS } from "@/lib/permissions";
import type { DamagedProduct } from "@/features/damaged-products/types/damaged-product.types";
import { useApproveDamagedProduct, useDisposeDamagedProduct, useRejectDamagedProduct } from "@/features/damaged-products/hooks/use-damaged-products";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface DamagedProductActionsProps {
  record: DamagedProduct;
  onDone?: () => void;
  className?: string;
}

/**
 * Lifecycle controls for a damage report:
 * pending → approve (writes stock down) / reject; approved → dispose (choose method).
 */
export function DamagedProductActions({ record, onDone, className }: DamagedProductActionsProps) {
  const approve = useApproveDamagedProduct();
  const reject = useRejectDamagedProduct();
  const dispose = useDisposeDamagedProduct();
  const [note, setNote] = React.useState("");
  const [method, setMethod] = React.useState<string>("");
  const [confirming, setConfirming] = React.useState<"approve" | "reject" | "dispose" | null>(null);

  const busy = approve.isPending || reject.isPending || dispose.isPending;

  const run = async (action: "approve" | "reject" | "dispose") => {
    if (action === "approve") await approve.mutateAsync({ id: record.id, input: note.trim() ? { note: note.trim() } : undefined });
    if (action === "reject") await reject.mutateAsync({ id: record.id, input: note.trim() ? { note: note.trim() } : undefined });
    if (action === "dispose") await dispose.mutateAsync({ id: record.id, input: { disposalMethod: method as DisposalMethod, note: note.trim() || undefined } });
    setConfirming(null);
    setNote("");
    setMethod("");
    onDone?.();
  };

  if (record.status === "disposed") {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <Badge variant="outline">
          <Trash2 className="size-3" />
          Disposed · {record.disposalMethod ? DISPOSAL_METHOD_LABELS[record.disposalMethod] : ""}
        </Badge>
        <span className="text-muted-foreground text-xs">{record.disposedAt ? new Date(record.disposedAt).toLocaleString() : ""}</span>
      </div>
    );
  }

  if (record.status === "rejected") {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <Badge variant="destructive">
          <XCircle className="size-3" />
          Rejected
        </Badge>
        <span className="text-muted-foreground text-xs">{record.reviewedBy?.name ?? ""}{record.reviewedAt ? ` · ${new Date(record.reviewedAt).toLocaleString()}` : ""}</span>
      </div>
    );
  }

  if (record.status === "approved") {
    return (
      <div className={cn("space-y-3 rounded-lg border p-4", className)}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Dispose of the damaged goods</h3>
            <p className="text-muted-foreground text-xs">Stock has been written down. Record how the physical items were disposed of.</p>
          </div>
          <Badge variant="success">
            <CheckCircle2 className="size-3" />
            Approved
          </Badge>
        </div>
        <PermissionGuard permission={PERMISSIONS.DAMAGED_PRODUCT_APPROVE}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[220px_minmax(0,1fr)_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="disposal-method" className="text-xs">
                Disposal method <span className="text-destructive">*</span>
              </Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger id="disposal-method" className="w-full" aria-label="Disposal method">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(DISPOSAL_METHOD_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="disposal-note" className="text-xs">
                Note (optional)
              </Label>
              <Textarea id="disposal-note" value={note} onChange={(event) => setNote(event.target.value)} rows={1} placeholder="Witnessed by, bin location, RMA number…" maxLength={500} />
            </div>
            <Button type="button" size="sm" onClick={() => void run("dispose")} disabled={!method || busy}>
              {dispose.isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Mark disposed
            </Button>
          </div>
        </PermissionGuard>
      </div>
    );
  }

  // pending
  return (
    <div className={cn("space-y-3 rounded-lg border p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Review damage report</h3>
          <p className="text-muted-foreground text-xs">
            Approving deducts <strong className="text-foreground">{record.quantity} {record.unit ?? "unit(s)"}</strong> from {record.product?.name ?? "the product"} and records a damage movement.
          </p>
        </div>
        <Badge variant="warning">
          <PackageX className="size-3" />
          Pending
        </Badge>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="damage-note" className="text-xs">
          Review note (optional)
        </Label>
        <Textarea id="damage-note" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Inspected the goods — confirmed unusable…" maxLength={500} />
      </div>
      <PermissionGuard permission={[PERMISSIONS.DAMAGED_PRODUCT_APPROVE, PERMISSIONS.DAMAGED_PRODUCT_REJECT]} fallback={<p className="text-muted-foreground text-xs">You do not have permission to review damage reports.</p>}>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => (confirming === "reject" ? void run("reject") : setConfirming("reject"))}
            disabled={busy}
            className="text-destructive hover:bg-destructive/10"
          >
            {reject.isPending ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
            {confirming === "reject" ? "Confirm reject" : "Reject"}
          </Button>
          <Button type="button" size="sm" onClick={() => (confirming === "approve" ? void run("approve") : setConfirming("approve"))} disabled={busy}>
            {approve.isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {confirming === "approve" ? "Confirm — write off stock" : "Approve & write off"}
          </Button>
        </div>
        {confirming && <p className="text-muted-foreground text-right text-xs">Click again to confirm.</p>}
      </PermissionGuard>
    </div>
  );
}
