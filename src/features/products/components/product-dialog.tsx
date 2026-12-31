"use client";

import * as React from "react";

import type { Product } from "@/features/products/types/product.types";
import { ProductForm } from "@/features/products/components/product-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

/** Quick create/edit dialog wrapping `ProductForm`. */
export function ProductDialog({ open, onOpenChange, product }: ProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-dialog sm:max-w-2xl">
        <DialogHeader>
          <p className="text-xs font-medium tracking-wide text-muted-foreground">Catalogue / Products</p>
          <DialogTitle>
            {product ? `Edit ${product.name}` : "New product"}
          </DialogTitle>
          <DialogDescription>
            {product ? "Update the product details below." : "Add a product to your catalogue."}
          </DialogDescription>
        </DialogHeader>
        <ProductForm
          product={product}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          submitLabel={product ? "Save changes" : "Create product"}
        />
      </DialogContent>
    </Dialog>
  );
}
