"use client";

import * as React from "react";
import { AlertCircle, RefreshCw, ShieldAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/types/api.types";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  title?: string;
  message?: React.ReactNode;
  /** Thrown error whose message should be displayed. */
  error?: unknown;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  compact?: boolean;
  forbidden?: boolean;
}

export function ErrorState({
  title,
  message,
  error,
  onRetry,
  retryLabel = "Try again",
  className,
  compact = false,
  forbidden,
}: ErrorStateProps) {
  const text = message ?? (error !== undefined ? getErrorMessage(error) : undefined);
  const isForbidden = forbidden ?? (typeof error === "object" && error !== null && (error as { status?: number }).status === 403);
  const Icon = isForbidden ? ShieldAlert : AlertCircle;
  const heading = title ?? (isForbidden ? "Access restricted" : "Something went wrong");

  return (
    <div
      data-slot="error-state"
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "gap-2 py-8" : "gap-3 py-14",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full",
          compact ? "size-10" : "size-14",
          isForbidden ? "bg-warning/15 text-warning" : "bg-destructive/10 text-destructive",
        )}
      >
        <Icon className={compact ? "size-5" : "size-7"} />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">{heading}</h3>
        {text && <p className="text-muted-foreground mx-auto max-w-md text-sm">{text}</p>}
      </div>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RefreshCw className="size-3.5" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
