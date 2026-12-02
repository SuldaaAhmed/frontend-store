"use client";

import * as React from "react";

import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { usePagination } from "@/hooks/use-pagination";

export interface UseListParamsOptions {
  pageSize?: number;
}

/**
 * Manages list page state: filters + pagination, with the invariant that any
 * filter change resets to page 1. Produces a flat `params` object ready to be
 * sent to the API and used as a React Query key.
 */
export function useListParams<T extends Record<string, unknown>>(
  initialFilters: T,
  options: UseListParamsOptions = {},
) {
  const initialRef = React.useRef(initialFilters);
  const [filters, setFilters] = React.useState<T>(initialFilters);
  const pagination = usePagination({ initialLimit: options.pageSize ?? DEFAULT_PAGE_SIZE });

  const setFilter = React.useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      pagination.goToFirstPage();
    },
    [pagination],
  );

  const patchFilters = React.useCallback(
    (patch: Partial<T>) => {
      setFilters((prev) => ({ ...prev, ...patch }));
      pagination.goToFirstPage();
    },
    [pagination],
  );

  const resetFilters = React.useCallback(() => {
    setFilters(initialRef.current);
    pagination.goToFirstPage();
  }, [pagination]);

  const activeFilterCount = React.useMemo(() => {
    return Object.values(filters).filter(
      (value) => value !== undefined && value !== null && value !== "" && value !== "all",
    ).length;
  }, [filters]);

  const params = React.useMemo(
    () => ({ ...filters, page: pagination.page, limit: pagination.limit }),
    [filters, pagination.page, pagination.limit],
  );

  return {
    filters,
    params,
    page: pagination.page,
    limit: pagination.limit,
    setPage: pagination.setPage,
    setLimit: pagination.setLimit,
    setFilter,
    patchFilters,
    resetFilters,
    activeFilterCount,
  };
}
