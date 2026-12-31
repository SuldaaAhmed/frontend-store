"use client";

import type { Category } from "@/features/categories/types/category.types";
import { CategoryForm } from "@/features/categories/components/category-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided the dialog edits an existing category. */
  category?: Category | null;
}

/** Quick create/edit dialog wrapping `CategoryForm`. */
export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-dialog sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? `Edit ${category.name}` : "New category"}</DialogTitle>
          <DialogDescription>
            {category ? "Update the category details below." : "Categories group products for reporting and filtering."}
          </DialogDescription>
        </DialogHeader>
        <CategoryForm category={category} onSuccess={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
