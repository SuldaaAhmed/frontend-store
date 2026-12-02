"use client";

import * as React from "react";

import { ErrorState } from "@/components/shared/error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Surface unexpected render errors in the console during development.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="rounded-xl border bg-card">
        <ErrorState
          title="This page hit an unexpected error"
          error={error}
          onRetry={reset}
          retryLabel="Reload page"
        />
      </div>
    </div>
  );
}
