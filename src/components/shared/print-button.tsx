"use client";

import * as React from "react";
import { Printer } from "lucide-react";

import { cn } from "@/lib/utils";
import { printDocument } from "@/lib/pdf-utils";
import { Button } from "@/components/ui/button";

export interface PrintButtonProps {
  disabled?: boolean;
  label?: string;
  className?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
}

/** Opens the browser print dialog. Hidden on paper via `print:hidden`. */
export function PrintButton({
  disabled,
  label = "Print",
  className,
  variant = "outline",
  size = "sm",
}: PrintButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled}
      onClick={printDocument}
      className={cn("print:hidden", className)}
    >
      <Printer className="size-4" />
      {label}
    </Button>
  );
}
