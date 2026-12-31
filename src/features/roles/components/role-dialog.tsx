"use client";

import type { Role } from "@/features/roles/types/role.types";
import { RoleForm } from "@/features/roles/components/role-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
}

/** Quick create/edit dialog wrapping `RoleForm` (permissions are managed on the role page). */
export function RoleDialog({ open, onOpenChange, role }: RoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-dialog sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{role ? `Edit ${role.name}` : "New role"}</DialogTitle>
          <DialogDescription>
            {role ? "Update the role name and description." : "Create a role, then assign permissions to it."}
          </DialogDescription>
        </DialogHeader>
        <RoleForm role={role} hidePermissions onSuccess={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} submitLabel={role ? "Save changes" : "Create role"} />
      </DialogContent>
    </Dialog>
  );
}
