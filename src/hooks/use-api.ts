"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { QUERY_STALE_TIME } from "@/lib/constants";
import type { PaginatedResponse } from "@/types/pagination.types";
import { getErrorMessage } from "@/types/api.types";

export interface UseApiQueryOptions {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number | false;
}

/** Generic read query. */
export function useApiQuery<T>(
  key: QueryKey,
  fetcher: () => Promise<T>,
  options: UseApiQueryOptions = {},
) {
  return useQuery<T>({
    queryKey: key,
    queryFn: fetcher,
    enabled: options.enabled ?? true,
    staleTime: options.staleTime ?? QUERY_STALE_TIME,
    refetchInterval: options.refetchInterval,
  });
}

/** Paginated list query that keeps the previous page visible while refetching. */
export function usePaginatedList<T>(
  key: QueryKey,
  fetcher: () => Promise<PaginatedResponse<T>>,
  enabled = true,
) {
  return useQuery<PaginatedResponse<T>>({
    queryKey: key,
    queryFn: fetcher,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: QUERY_STALE_TIME,
  });
}

export interface ApiMutationConfig<TVars, TData> {
  mutationFn: (vars: TVars) => Promise<TData>;
  /** Query keys (prefixes) invalidated on success. Pass `[[]]` to invalidate everything. */
  invalidate?: QueryKey[];
  successMessage?: string | ((data: TData, vars: TVars) => string);
  onSuccess?: (data: TData, vars: TVars) => void | Promise<void>;
  onError?: (error: unknown, vars: TVars) => void;
  showErrorToast?: boolean;
}

/** Generic mutation with toasts and cache invalidation. */
export function useApiMutation<TVars, TData>(config: ApiMutationConfig<TVars, TData>) {
  const queryClient = useQueryClient();
  const { invalidate, successMessage, onSuccess, onError, showErrorToast = true } = config;

  return useMutation<TData, Error, TVars>({
    mutationFn: (vars) => config.mutationFn(vars),
    onSuccess: async (data, vars) => {
      if (successMessage) {
        toast.success(
          typeof successMessage === "function" ? successMessage(data, vars) : successMessage,
        );
      }
      for (const key of invalidate ?? []) {
        await queryClient.invalidateQueries({ queryKey: key });
      }
      await onSuccess?.(data, vars);
    },
    onError: (error, vars) => {
      if (showErrorToast) toast.error(getErrorMessage(error));
      onError?.(error, vars);
    },
  });
}
