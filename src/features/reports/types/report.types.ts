import type { ReportRecord, SummaryItem } from "@/types/common.types";
import type { ReportType } from "@/lib/constants";

export type ReportColumnFormat = "text" | "number" | "currency" | "date" | "datetime" | "status" | "boolean";

export interface ReportColumn {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  format?: ReportColumnFormat;
}

export interface ReportResult {
  type: ReportType;
  title: string;
  period: { from?: string; to?: string };
  generatedAt: string;
  columns: ReportColumn[];
  rows: ReportRecord[];
  summary: SummaryItem[];
  totalRows: number;
}

export interface ReportParams {
  bonusOnly?: boolean;
  direction?: "IN" | "OUT";
  reference?: string;
  store?: string;
  product?: string;
  from?: string;
  to?: string;
  status?: string;
  search?: string;
  categoryId?: string;
  productId?: string;
  deliveryStaffId?: string;
}

export interface ReportMeta {
  type: ReportType;
  title: string;
  description: string;
  route: string;
}

export const REPORT_META: Record<ReportType, ReportMeta> = {
  inventory: {
    type: "inventory",
    title: "Inventory",
    description: "Current stock levels, valuation and status per product.",
    route: "/reports/inventory",
  },
  stock_in: {
    type: "stock_in",
    title: "Stock In",
    description: "All goods received within the selected period.",
    route: "/reports/stock-in",
  },
  stock_out: {
    type: "stock_out",
    title: "Stock Out",
    description: "All goods issued within the selected period.",
    route: "/reports/stock-out",
  },
  transfers: {
    type: "transfers",
    title: "Transfers",
    description: "Incoming and outgoing stock transfers.",
    route: "/reports/transfers",
  },
  deliveries: {
    type: "deliveries",
    title: "Deliveries",
    description: "Delivery performance, status and staff workload.",
    route: "/reports/deliveries",
  },
  verification: {
    type: "verification",
    title: "Verification",
    description: "Verification queue outcomes and reviewer activity.",
    route: "/reports/verification",
  },
  adjustments: {
    type: "adjustments",
    title: "Adjustments",
    description: "Stock adjustments requested and approved.",
    route: "/reports/adjustments",
  },
  damaged_products: {
    type: "damaged_products",
    title: "Damaged Products",
    description: "Damaged, expired and written-off products.",
    route: "/reports/damaged-products",
  },
};

/** Converts report columns into export columns for PDF/CSV. */
export function reportColumnsToExport(columns: ReportColumn[]) {
  return columns.map((column) => ({
    key: column.key,
    header: column.label,
    align: column.align ?? "left",
  }));
}

export interface DailyOperation {
  id: string;
  reference: string;
  date: string;
  type: string;
  status?: string;
  actor: string | null;
  context?: string | null;
  reviewer?: string | null;
  items: {
    product: { id: string; name: string; unit: string };
    quantity: number;
    bonusQuantity?: number;
    bonusReason?: string | null;
    expected?: number | null;
    damaged?: number;
    missing?: number;
    difference?: number;
    note?: string | null;
  }[];
}

export interface DailyOperationsResult {
  date: string;
  summary: Record<"customers" | "stockIn" | "stockOut" | "transfers" | "adjustments" | "damaged" | "verifications", number>;
  customers: {
    id: string; name: string; total: number;
    products: { name: string; quantity: number; bonusQuantity?: number }[];
    orders: { id: string; reference: string; staff: string | null; status: string | null; deliveredAt: string | null }[];
  }[];
  stockIn: DailyOperation[];
  stockOut: DailyOperation[];
  transfers: DailyOperation[];
  adjustments: DailyOperation[];
  damaged: DailyOperation[];
  verifications: DailyOperation[];
}