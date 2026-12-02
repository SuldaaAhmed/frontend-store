"use client";

import type { Customer } from "@/features/customers/types/customer.types";
import { CustomerForm } from "@/features/customers/components/customer-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}

/** Quick create/edit dialog wrapping `CustomerForm`. */
export function CustomerDialog({ open, onOpenChange, customer }: CustomerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{customer ? `Edit ${customer.name}` : "New customer"}</DialogTitle>
          <DialogDescription>
            {customer ? "Update the customer details below." : "Add a customer to your directory."}
          </DialogDescription>
        </DialogHeader>
        <CustomerForm
          customer={customer}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          submitLabel={customer ? "Save changes" : "Create customer"}
        />
      </DialogContent>
    </Dialog>
  );
}
