"use client";

import type { User } from "@/features/users/types/user.types";
import { UserForm } from "@/features/users/components/user-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
}

/** Quick create/edit dialog wrapping `UserForm`. */
export function UserDialog({ open, onOpenChange, user }: UserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{user ? `Edit ${user.name}` : "New user"}</DialogTitle>
          <DialogDescription>{user ? "Update the user's details and access." : "Invite a team member to StockFlow."}</DialogDescription>
        </DialogHeader>
        <UserForm user={user} onSuccess={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} submitLabel={user ? "Save changes" : "Create user"} />
      </DialogContent>
    </Dialog>
  );
}
