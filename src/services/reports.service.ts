import { apiClient, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ApiResponse } from "@/types/api.types";
import type { ReportType } from "@/lib/constants";
import {
  REPORT_META,
  type DailyOperationsResult,
  type ReportColumn,
  type ReportParams,
  type ReportResult,
} from "@/features/reports/types/report.types";
import type { ReportRecord } from "@/types/common.types";

const reference: ReportColumn = { key: "referenceNumber", label: "Reference" };
const date: ReportColumn = { key: "date", label: "Date", format: "date" };
const products: ReportColumn = { key: "products", label: "Products" };
const status: ReportColumn = { key: "status", label: "Status", format: "status" };

const columns: Record<ReportType, ReportColumn[]> = {
  stock_in: [reference, date, { key: "type", label: "Type" }, products, { key: "party", label: "Source" }, status],
  stock_out: [reference, date, { key: "type", label: "Type" }, products, { key: "party", label: "Recipient" }, status],
  transfers: [reference, { key: "direction", label: "Transfer type" }, { key: "date", label: "Date and time", format: "datetime" },
    { key: "source", label: "From" }, { key: "destination", label: "To" },
    { key: "productCount", label: "Products", format: "number" }, { key: "totalQuantity", label: "Total quantity", format: "number" },
    { key: "good", label: "Good", format: "number" }, { key: "damaged", label: "Damaged", format: "number" },
    { key: "missing", label: "Missing", format: "number" }, { key: "createdBy", label: "Created by" }, status],
  inventory: [products, { key: "currentQuantity", label: "Quantity", format: "number" }, status],
  deliveries: [reference, { key: "pickedUpAt", label: "Picked up", format: "date" }, { key: "staff", label: "Delivery staff" }, status],
  verification: [reference, { key: "verificationDate", label: "Date", format: "date" }, status],
  adjustments: [reference, { key: "createdAt", label: "Date", format: "date" }, products, { key: "reason", label: "Reason" }, status],
  damaged_products: [reference, { key: "damagedAt", label: "Date", format: "date" }, products, { key: "quantity", label: "Quantity", format: "number" }, { key: "reason", label: "Reason" }, status],
};

interface ReportRow extends ReportRecord {
  status?: string;
  product?: { name: string; minimumStock?: number };
  currentQuantity?: number;
  items?: { product?: { name: string; unit?: string }; receivedQuantity?: number; quantity?: number; bonusQuantity?: number; bonusReason?: string | null; good?: number; damaged?: number; missing?: number }[];
  deliveryStaff?: { fullName: string };
  customer?: { fullName: string };
}

const typeNames: Record<string, string> = {
  NEW_STOCK: "New Stock", CUSTOMER_RETURN: "Customer Return", TRANSFER_IN: "Transfer In",
  OPENING_BALANCE: "Opening Balance", CUSTOMER: "Customer Order", CASH_CUSTOMER: "Cash Customer",
  SAMPLE: "Gift", TRANSFER_OUT: "Transfer Out",
};

export interface DailyStockMovementResult {
  startDate: string;
  endDate: string;
  products: {
    id: string;
    name: string;
    days: { date: string; openingBalance: number; received: number; stockOut: number; closingBalance: number }[];
  }[];
}

export const reportsService = {
  async dailyOperations(date?: string) {
    return unwrap(await apiClient.get<ApiResponse<DailyOperationsResult>>(
      "/reports/daily-operations", { params: { date } },
    ));
  },

  async dailyStockMovement(startDate: string, endDate: string): Promise<DailyStockMovementResult> {
    return unwrap(await apiClient.get<ApiResponse<DailyStockMovementResult>>(
      "/reports/daily-stock-movement",
      { params: { startDate, endDate } },
    ));
  },

  async generate(type: ReportType, params: ReportParams = {}): Promise<ReportResult> {
    const { from, to, status: statusFilter, bonusOnly, ...filters } = params;
    const data = unwrap(await apiClient.get<ApiResponse<ReportRow[] | ReportResult>>(
      API_ENDPOINTS.REPORTS.GENERATE(type),
      { params: { ...filters, bonusOnly: bonusOnly ? "true" : undefined, startDate: from, endDate: to } },
    ));
    if (!Array.isArray(data)) return data;

    const rows = data.filter(row => !bonusOnly || row.items?.some(item => item.bonusQuantity)).map((row) => ({
      ...row,
      type: typeNames[String(row.type)] ?? row.type,
      direction: row.direction === "IN" ? "Transfer In" : row.direction === "OUT" ? "Transfer Out" : undefined,
      party: row.sourceStoreName ?? row.destinationStoreName ?? row.supplierName ??
        row.customer?.fullName ?? row.cashCustomerName ?? row.sampleGivenTo,
      products: row.product?.name ?? row.items?.map((item) => {
        const quantity = item.receivedQuantity ?? item.quantity;
        const name = [item.product?.name, quantity, item.product?.unit].filter((part) => part != null).join(" ") + (item.bonusQuantity ? ` (${(quantity ?? 0) - item.bonusQuantity} sale + ${item.bonusQuantity} bonus: ${item.bonusReason ?? ""})` : "");
        if (type === "transfers" && item.good !== undefined) {
          const pending = (quantity ?? 0) - item.good - (item.damaged ?? 0) - (item.missing ?? 0);
          return `${name} sent (${item.good} received, ${item.damaged} damaged, ${item.missing} missing, ${pending} pending)`;
        }
        return name;
      }).join(", "),
      staff: row.deliveryStaff?.fullName,
      status: row.status === "RECEIVED" ? "completed" : row.status === "ON_DELIVERY" ? "in_transit" :
        row.status === "NOT_DELIVERED" ? "failed" : row.status?.toLowerCase() ??
        (row.currentQuantity == null ? undefined : row.currentQuantity <= 0 ? "out_of_stock" :
          row.currentQuantity <= (row.product?.minimumStock ?? 0) ? "low_stock" : "in_stock"),
    })).filter((row) => !statusFilter || row.status === statusFilter);

    return {
      type, title: `${REPORT_META[type].title} Report`, generatedAt: new Date().toISOString(),
      period: { from, to }, columns: columns[type], rows, summary: [], totalRows: rows.length,
    };
  },
};
