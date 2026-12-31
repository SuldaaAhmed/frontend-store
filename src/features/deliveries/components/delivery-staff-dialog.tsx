"use client";

import type { DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import { DeliveryStaffForm } from "@/features/deliveries/components/delivery-staff-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface DeliveryStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff?: DeliveryStaff | null;
}

export function DeliveryStaffDialog({ open, onOpenChange, staff }: DeliveryStaffDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-dialog sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{staff ? `Edit ${staff.name}` : "Add delivery staff"}</DialogTitle>
          <DialogDescription>{staff ? "Update contact details or vehicle." : "Riders and drivers you can assign to deliveries."}</DialogDescription>
        </DialogHeader>
        <DeliveryStaffForm staff={staff} onSuccess={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} submitLabel={staff ? "Save changes" : "Add staff member"} />
      </DialogContent>
    </Dialog>
  );
}
