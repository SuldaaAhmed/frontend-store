"use client";

import * as React from "react";

import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
}

export function usePagination({
  initialPage = 1,
  initialLimit = DEFAULT_PAGE_SIZE,
}: UsePaginationOptions = {}) {
  const [page, setPageState] = React.useState(initialPage);
  const [limit, setLimitState] = React.useState(initialLimit);

  const setPage = React.useCallback((next: number) => {
    setPageState(Math.max(1, Math.trunc(next)));
  }, []);

  const setLimit = React.useCallback((next: number) => {
    setLimitState(next);
    setPageState(1);
  }, []);

  const nextPage = React.useCallback(() => setPageState((p) => p + 1), []);
  const prevPage = React.useCallback(() => setPageState((p) => Math.max(1, p - 1)), []);
  const goToFirstPage = React.useCallback(() => setPageState(1), []);

  const reset = React.useCallback(() => {
    setPageState(initialPage);
    setLimitState(initialLimit);
  }, [initialPage, initialLimit]);

  /** Visible range for a given total, e.g. `{ from: 11, to: 20 }`. */
  const describeRange = React.useCallback(
    (total: number) => {
      if (total === 0) return { from: 0, to: 0 };
      return {
        from: (page - 1) * limit + 1,
        to: Math.min(total, page * limit),
      };
    },
    [page, limit],
  );

  return {
    page,
    limit,
    setPage,
    setLimit,
    nextPage,
    prevPage,
    goToFirstPage,
    reset,
    describeRange,
  };
}
