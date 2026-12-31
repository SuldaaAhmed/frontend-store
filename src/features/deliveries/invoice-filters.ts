export type InvoiceDateFilter = "all" | "today" | "yesterday";

// Nairobi uses UTC+3 throughout the year.
export function nairobiDate(value: string | number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function matchesInvoiceDate(
  dates: readonly string[],
  filter: InvoiceDateFilter,
  now = Date.now(),
): boolean {
  if (filter === "all") return true;
  const target = nairobiDate(now - (filter === "yesterday" ? 86400000 : 0));
  return dates.some(date => nairobiDate(date) === target);
}
