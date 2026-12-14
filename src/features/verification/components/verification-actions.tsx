"use client";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";
import type { Verification } from "../types/verification.types";
import { useApproveVerification, useReviewVerification } from "../hooks/use-verification";

export function VerificationActions({ verification, onDone }: { verification: Verification; onDone?: () => void }) {
  const review = useReviewVerification();
  const approve = useApproveVerification();
  const { confirm, dialog } = useConfirm();
  const draft = verification.status === "draft";
  if (!draft && verification.status !== "reviewed") return null;
  const action = draft ? review : approve;
  return (
    <PermissionGuard permission={draft ? PERMISSIONS.VERIFICATION_UPDATE : PERMISSIONS.VERIFICATION_APPROVE}>
      <Button type="button" disabled={action.isPending} onClick={() => void confirm({
        title: draft ? "Mark this count reviewed?" : "Apply these physical counts?",
        description: draft ? "Review locks the submitted counts. Inventory changes only after approval." :
          "Approval replaces physical stock with the reviewed counts. Any resulting reservation shortages will be flagged.",
        confirmText: draft ? "Mark reviewed" : "Approve and update inventory",
        onConfirm: async () => { await action.mutateAsync({ id: verification.id }); onDone?.(); },
      })}>{draft ? "Review count" : "Approve count"}</Button>
      {dialog}
    </PermissionGuard>
  );
}
