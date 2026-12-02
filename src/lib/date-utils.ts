import {
  addDays,
  endOfDay,
  endOfMonth,
  format,
  formatDistanceToNowStrict,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";

import { API_DATE_FORMAT, DATE_FORMAT, DATETIME_FORMAT, TIME_FORMAT } from "@/lib/constants";
import type { DateRange } from "@/types/common.types";

export type DateInput = string | number | Date | null | undefined;

export function parseDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : typeof value === "number" ? new Date(value) : parseISO(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: DateInput, pattern: string = DATE_FORMAT, fallback = "—"): string {
  const date = parseDate(value);
  return date ? format(date, pattern) : fallback;
}

export function formatDateTime(value: DateInput, pattern: string = DATETIME_FORMAT, fallback = "—"): string {
  return formatDate(value, pattern, fallback);
}

export function formatTime(value: DateInput, fallback = "—"): string {
  return formatDate(value, TIME_FORMAT, fallback);
}

export function formatRelativeTime(value: DateInput): string {
  const date = parseDate(value);
  if (!date) return "—";
  const diff = date.getTime() - Date.now();
  if (Math.abs(diff) < 45_000) return "just now";
  const distance = formatDistanceToNowStrict(date, { addSuffix: true });
  return distance;
}

export function formatDaysUntil(value: DateInput): string {
  const date = parseDate(value);
  if (!date) return "—";
  const days = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return `${Math.abs(days)} d overdue`;
  if (days === 0) return "Due today";
  return `${days} d left`;
}

export function formatDateRange(range: DateRange | undefined | null): string {
  if (!range || (!range.from && !range.to)) return "All time";
  if (range.from && range.to) {
    return `${format(range.from, "MMM d")} – ${format(range.to, DATE_FORMAT)}`;
  }
  if (range.from) return `From ${format(range.from, DATE_FORMAT)}`;
  return `Until ${format(range.to!, DATE_FORMAT)}`;
}

/** Value for `<input type="date">`. */
export function toDateInputValue(value: DateInput): string {
  const date = parseDate(value);
  return date ? format(date, API_DATE_FORMAT) : "";
}

/** Value for API query strings. */
export function toApiDate(value: DateInput, end = false): string | undefined {
  const date = parseDate(value);
  if (!date) return undefined;
  return format(end ? endOfDay(date) : startOfDay(date), API_DATE_FORMAT);
}

export function toApiDateRange(range?: DateRange | null): { from?: string; to?: string } {
  return {
    from: toApiDate(range?.from),
    to: toApiDate(range?.to, true),
  };
}

export function daysAgo(n: number, base: Date = new Date()): Date {
  return subDays(base, n);
}

export function daysFromNow(n: number, base: Date = new Date()): Date {
  return addDays(base, n);
}

export function startOfToday(): Date {
  return startOfDay(new Date());
}

export function endOfToday(): Date {
  return endOfDay(new Date());
}

export function startOfCurrentMonth(): Date {
  return startOfMonth(new Date());
}

export function endOfCurrentMonth(): Date {
  return endOfMonth(new Date());
}

export function isDateInRange(date: DateInput, from?: DateInput, to?: DateInput): boolean {
  const d = parseDate(date);
  if (!d) return false;
  const f = parseDate(from);
  const t = parseDate(to);
  if (!f && !t) return true;
  return isWithinInterval(d, {
    start: f ? startOfDay(f) : new Date(0),
    end: t ? endOfDay(t) : new Date(Date.now() + 86_400_000),
  });
}

export type DateRangePreset =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "last_90_days"
  | "this_month"
  | "last_month";

export const DATE_RANGE_PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7_days", label: "Last 7 days" },
  { value: "last_30_days", label: "Last 30 days" },
  { value: "last_90_days", label: "Last 90 days" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
];

export function getDateRangePreset(preset: DateRangePreset): DateRange {
  const now = new Date();
  switch (preset) {
    case "today":
      return { from: startOfDay(now), to: now };
    case "yesterday": {
      const y = subDays(now, 1);
      return { from: startOfDay(y), to: endOfDay(y) };
    }
    case "last_7_days":
      return { from: startOfDay(subDays(now, 6)), to: now };
    case "last_30_days":
      return { from: startOfDay(subDays(now, 29)), to: now };
    case "last_90_days":
      return { from: startOfDay(subDays(now, 89)), to: now };
    case "this_month":
      return { from: startOfMonth(now), to: now };
    case "last_month": {
      const prev = subMonths(now, 1);
      return { from: startOfMonth(prev), to: endOfMonth(prev) };
    }
  }
}

export function isSameRange(a: DateRange | undefined, b: DateRange | undefined): boolean {
  const af = a?.from?.getTime();
  const at = a?.to?.getTime();
  const bf = b?.from?.getTime();
  const bt = b?.to?.getTime();
  return af === bf && at === bt;
}

export function detectPreset(range: DateRange | undefined): DateRangePreset | null {
  if (!range) return null;
  for (const preset of DATE_RANGE_PRESETS) {
    if (isSameRange(getDateRangePreset(preset.value), range)) return preset.value;
  }
  return null;
}

export function eachDayBetween(from: Date, to: Date): Date[] {
  const days: Date[] = [];
  const end = endOfDay(to);
  for (let d = startOfDay(from); d <= end; d = addDays(d, 1)) days.push(d);
  return days;
}

export function dateKey(value: DateInput): string {
  const date = parseDate(value);
  return date ? format(date, API_DATE_FORMAT) : "";
}
