"use client";

import * as React from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getErrorMessage } from "@/types/api.types";

export interface ConfirmOptions {
  title: string;
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  /** Optional async work executed when the user confirms. */
  onConfirm?: () => Promise<void> | void;
}

interface ConfirmState {
  open: boolean;
  options: ConfirmOptions | null;
  resolve: ((value: boolean) => void) | null;
}

const CLOSED: ConfirmState = { open: false, options: null, resolve: null };

/**
 * Imperative confirmation dialog.
 *
 * ```tsx
 * const { confirm, dialog } = useConfirm();
 * const ok = await confirm({ title: 'Delete product?', variant: 'destructive' });
 * return <>{dialog}</>
 * ```
 */
export function useConfirm() {
  const [state, setState] = React.useState<ConfirmState>(CLOSED);
  const [busy, setBusy] = React.useState(false);

  const close = React.useCallback((result: boolean) => {
    setState((prev) => {
      prev.resolve?.(result);
      return CLOSED;
    });
    setBusy(false);
  }, []);

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setState({ open: true, options, resolve });
      }),
    [],
  );

  const handleConfirm = React.useCallback(async () => {
    const { options } = state;
    if (!options?.onConfirm) {
      close(true);
      return;
    }
    setBusy(true);
    try {
      await options.onConfirm();
      close(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
      close(false);
    } finally {
      setBusy(false);
    }
  }, [state, close]);

  const dialog = React.createElement(ConfirmDialog, {
    open: state.open,
    onOpenChange: (open: boolean) => {
      if (!open) close(false);
    },
    title: state.options?.title ?? "",
    description: state.options?.description,
    confirmText: state.options?.confirmText,
    cancelText: state.options?.cancelText,
    variant: state.options?.variant,
    loading: busy,
    onConfirm: handleConfirm,
  });

  return { confirm, dialog };
}
