"use client";

import * as React from "react";

import type { DateRange } from "@/types/common.types";

export interface UseDateRangeOptions {
  /** Seconds the date range stays in the URL-less state before reset — unused; kept for symmetry. */
  initial?: DateRange | null;
}

/**
 * Small state wrapper around `DateRange` for list filters. Keeps `from`/`to` as ISO strings ready
 * for API params and exposes `isActive` for the filter bar badge.
 */
export function useDateRange(initial?: DateRange | null) {
  const [value, setValue] = React.useState<DateRange | undefined>(initial ?? undefined);

  const onChange = React.useCallback((range: DateRange | undefined) => setValue(range), []);
  const clear = React.useCallback(() => setValue(undefined), []);

  const from = value?.from ? startOfDay(value.from).toISOString() : undefined;
  const to = value?.to ? endOfDay(value.to).toISOString() : undefined;
  const isActive = Boolean(from || to);

  return { value, onChange, clear, from, to, isActive };
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function endOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}
