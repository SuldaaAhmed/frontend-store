"use client";

import * as React from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import type { Verification, VerificationDecisionInput } from "@/features/verification/types/verification.types";
import { useApproveVerification, useRejectVerification } from "@/features/verification/hooks/use-verification";
import { useConfirm } from "@/hooks/use-confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PermissionGuard } from "@/components/shared/permission-guard";

export interface VerificationActionsProps {
  verification: Verification;
  onDone?: () => void;
  className?: string;
}

/**
 * Approve / reject panel for a pending verification. Reviewers can record the quantity
 * actually counted per item; a mismatch is flagged but does not block approval.
 */
export function VerificationActions({ verification, onDone, className }: VerificationActionsProps) {
  const approve = useApproveVerification();
  const reject = useRejectVerification();
  const { confirm, dialog } = useConfirm();

  const [received, setReceived] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of verification.items) initial[item.id] = item.receivedQuantity === null || item.receivedQuantity === undefined ? "" : String(item.receivedQuantity);
    return initial;
  });
  const [note, setNote] = React.useState("");

  const parsed = verification.items.map((item) => {
    const raw = received[item.id];
    const value = raw === "" || raw === undefined ? null : Number(raw);
    return { item, value: value !== null && Number.isFinite(value) ? value : null };
  });
  const mismatches = parsed.filter(({ item, value }) => value !== null && value !== item.expectedQuantity);
  const totalVerified = parsed.reduce((acc, { value }) => acc + (value ?? 0), 0);
  const anyInvalid = parsed.some(({ value }) => value !== null && value < 0);

  const buildInput = (): VerificationDecisionInput => ({
    note: note.trim() || undefined,
    items: parsed
      .filter(({ value }) => value !== null)
      .map(({ item, value }) => ({ id: item.id, receivedQuantity: value as number, note: item.note ?? undefined })),
  });

  const handleApprove = async () => {
    const proceed =
      mismatches.length === 0
        ? true
        : await confirm({
            title: "Approve with mismatches?",
            description: `${mismatches.length} item(s) have a counted quantity different from what was expected. You can still approve and record the difference in the note.`,
            confirmText: "Approve anyway",
            variant: "default",
            onConfirm: async () => undefined,
          });
    if (!proceed) return;
    await approve.mutateAsync({ id: verification.id, input: buildInput() });
    onDone?.();
  };

  const handleReject = async () => {
    await reject.mutateAsync({ id: verification.id, input: buildInput() });
    onDone?.();
  };

  if (verification.status !== "pending") {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5", className)}>
        <Badge variant={verification.status === "approved" ? "success" : "destructive"}>
          {verification.status === "approved" ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
          {verification.status === "approved" ? "Approved" : "Rejected"}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {verification.verifiedBy?.name ?? "A reviewer"} · {verification.verifiedAt ? new Date(verification.verifiedAt).toLocaleString() : ""}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4 rounded-lg border p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Record counted quantities</h3>
          <p className="text-muted-foreground text-xs">Leave blank if an item could not be counted. Expected quantities are shown for reference.</p>
        </div>
        <div className="text-right">
          <p className="text-muted-foreground text-[11px]">Counted total</p>
          <p className={cn("text-lg font-semibold tabular-nums", mismatches.length > 0 ? "text-warning" : "text-success")}>{formatNumber(totalVerified)}</p>
        </div>
      </div>

      <ul className="divide-y rounded-lg border">
        {verification.items.map((item) => {
          const value = received[item.id] ?? "";
          const numeric = value === "" ? null : Number(value);
          const mismatch = numeric !== null && numeric !== item.expectedQuantity;
          return (
            <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_88px_88px] items-center gap-3 px-3 py-2">
              <div className="min-w-0">
                <Label htmlFor={`received-${item.id}`} className="block truncate text-sm font-medium">
                  {item.productName}
                </Label>
              </div>
              <span className="text-muted-foreground text-right text-xs tabular-nums">exp. {item.expectedQuantity}</span>
              <Input
                id={`received-${item.id}`}
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={value}
                placeholder="—"
                onChange={(event) => setReceived((prev) => ({ ...prev, [item.id]: event.target.value }))}
                className={cn("h-8 text-right tabular-nums", mismatch && "border-warning bg-warning/10")}
                aria-invalid={mismatch || undefined}
              />
            </li>
          );
        })}
      </ul>

      {mismatches.length > 0 && (
        <p className="text-warning text-xs">
          {mismatches.length} item{mismatches.length === 1 ? "" : "s"} differ from the expected quantity.
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="reviewer-note" className="text-xs">
          Reviewer note {reject.isPending ? "" : "(optional)"}
        </Label>
        <Textarea id="reviewer-note" value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="Explain discrepancies, damage, or why this is being rejected…" maxLength={500} />
      </div>

      <PermissionGuard permission={[PERMISSIONS.VERIFICATION_APPROVE, PERMISSIONS.VERIFICATION_REJECT]} fallback={<p className="text-muted-foreground text-xs">You do not have permission to review verifications.</p>}>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
          <Button type="button" variant="outline" size="sm" onClick={() => void handleReject()} disabled={approve.isPending || reject.isPending || anyInvalid} className="text-destructive hover:bg-destructive/10">
            {reject.isPending ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
            Reject
          </Button>
          <Button type="button" size="sm" onClick={() => void handleApprove()} disabled={approve.isPending || reject.isPending || anyInvalid}>
            {approve.isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {mismatches.length > 0 ? "Approve with differences" : "Approve"}
          </Button>
        </div>
      </PermissionGuard>
      {dialog}
    </div>
  );
}
