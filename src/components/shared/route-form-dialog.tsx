"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const CloseRouteForm = createContext<(() => void) | null>(null);

/** Form completion returns to the background page when opened through an intercepted route. */
export function useFormNavigation() {
  const router = useRouter();
  const close = useContext(CloseRouteForm);
  return {
    push: (href: string) => close ? close() : router.push(href),
    refresh: () => { if (!close) router.refresh(); },
  };
}

export function RouteFormDialog({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const close = () => router.back();
  return (
    <Dialog open onOpenChange={open => { if (!open) close(); }}>
      <DialogContent className="route-form-dialog sm:max-w-3xl" data-edit={title.startsWith("Edit") || undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">Complete the details below.</DialogDescription>
        </DialogHeader>
        <div className="route-form-body">
          <CloseRouteForm.Provider value={close}>{children}</CloseRouteForm.Provider>
        </div>
      </DialogContent>
    </Dialog>
  );
}
