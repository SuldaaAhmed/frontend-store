import { formatMoney } from "@/lib/currency-utils";
import { humanize } from "@/lib/utils";

export function formatNumber(
  value: number | string | null | undefined,
  options?: Intl.NumberFormatOptions,
): string {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", options ?? { maximumFractionDigits: 2 }).format(n);
}

export function formatCompact(value: number | string | null | undefined): string {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatQuantity(value: number | string | null | undefined, unit?: string | null): string {
  const formatted = formatNumber(value, { maximumFractionDigits: 2 });
  if (formatted === "—") return formatted;
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatCurrency(
  value: number | string | null | undefined,
  currency?: string,
): string {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  if (!Number.isFinite(n)) return "—";
  return formatMoney(n, currency);
}

export function formatPercent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

export function formatBoolean(value: unknown): string {
  return value ? "Yes" : "No";
}

export function formatStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  return humanize(status);
}

/** `formatReference('PO', 12)` → `PO-000012` */
export function formatReference(prefix: string, value: number | string, width = 6): string {
  return `${prefix}-${String(value).padStart(width, "0")}`;
}

export function formatName(first?: string | null, last?: string | null): string {
  return [first, last].filter(Boolean).join(" ") || "—";
}

export function formatPhone(phone?: string | null): string {
  return phone?.trim() || "—";
}

export function formatDuration(minutes: number): string {
  if (minutes < 1) return "<1 min";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (hours < 24) return rest ? `${hours} h ${rest} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  return `${days} d ${hours % 24} h`;
}

export function formatDelta(current: number, previous: number): { value: number; label: string } {
  if (!previous) return { value: 0, label: "—" };
  const pct = ((current - previous) / previous) * 100;
  return { value: pct, label: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%` };
}
