import { DEFAULT_CURRENCY } from "@/lib/constants";

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

export const CURRENCIES: Record<string, CurrencyInfo> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB" },
  KES: { code: "KES", symbol: "KSh", name: "Kenyan Shilling", locale: "en-KE" },
  SOS: { code: "SOS", symbol: "Sh", name: "Somali Shilling", locale: "so-SO" },
  ETB: { code: "ETB", symbol: "Br", name: "Ethiopian Birr", locale: "am-ET" },
  DJF: { code: "DJF", symbol: "Fdj", name: "Djiboutian Franc", locale: "fr-DJ" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "ar-AE" },
  INR: { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  CNY: { code: "CNY", symbol: "¥", name: "Chinese Yuan", locale: "zh-CN" },
};

export const CURRENCY_OPTIONS = Object.values(CURRENCIES).map((c) => ({
  value: c.code,
  label: `${c.code} — ${c.name} (${c.symbol})`,
}));

export function getCurrencyInfo(code: string): CurrencyInfo {
  return CURRENCIES[code] ?? { code, symbol: code, name: code, locale: "en-US" };
}

export function getActiveCurrency(): string {
  return DEFAULT_CURRENCY;
}

export function currencySymbol(code?: string): string {
  return getCurrencyInfo(code ?? getActiveCurrency()).symbol;
}

export function formatMoney(
  amount: number | null | undefined,
  currency?: string,
  options?: { compact?: boolean; decimals?: number },
): string {
  const code = currency ?? getActiveCurrency();
  const info = getCurrencyInfo(code);
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) return "—";
  try {
    return new Intl.NumberFormat(info.locale, {
      style: "currency",
      currency: code,
      notation: options?.compact ? "compact" : "standard",
      maximumFractionDigits: options?.decimals ?? 2,
      minimumFractionDigits: options?.decimals ?? (options?.compact ? 0 : 2),
    }).format(Number(amount));
  } catch {
    return `${info.symbol}${Number(amount).toFixed(2)}`;
  }
}
