/**
 * Application-wide constants. This module must stay free of browser-only and
 * React imports because it is also loaded by `src/proxy.ts`.
 */

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "StockFlow";
export const APP_DESCRIPTION =
  "Inventory, stock movements and store operations — in one place.";
export const APP_VERSION = "0.1.0";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";
export const DEFAULT_CURRENCY = "KES";

/* Storage ---------------------------------------------------------------- */
export const AUTH_TOKEN_COOKIE = "stockflow_token";
export const AUTH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const AUTH_TOKEN_STORAGE_KEY = "stockflow.token";
export const AUTH_USER_STORAGE_KEY = "stockflow.user";
export const STORE_SETTINGS_STORAGE_KEY = "stockflow.store-settings";
export const SIDEBAR_COLLAPSED_STORAGE_KEY = "stockflow.sidebar.collapsed";

/** Event dispatched on `window` when the API answers with 401. */
export const UNAUTHORIZED_EVENT = "stockflow:unauthorized";

/* Lists ------------------------------------------------------------------ */
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const QUERY_STALE_TIME = 30 * 1000;
export const QUERY_STALE_TIME_LONG = 5 * 60 * 1000;
export const DEBOUNCE_DELAY = 350;

/* Domain defaults -------------------------------------------------------- */
export const DEFAULT_LOW_STOCK_THRESHOLD = 10;
export const DEFAULT_RESERVATION_DAYS = 7;
export const DEFAULT_DELIVERY_DAYS = 2;

/* Date formats ----------------------------------------------------------- */
export const DATE_FORMAT = "MMM d, yyyy";
export const DATETIME_FORMAT = "MMM d, yyyy · h:mm a";
export const TIME_FORMAT = "h:mm a";
export const API_DATE_FORMAT = "yyyy-MM-dd";

/* Enums ------------------------------------------------------------------ */
export const ENTITY_STATUSES = ["active", "inactive"] as const;
export type EntityStatusValue = (typeof ENTITY_STATUSES)[number];

export const USER_STATUSES = ["active", "inactive", "suspended"] as const;
export type UserStatusValue = (typeof USER_STATUSES)[number];

export const STOCK_IN_TYPES = [
  "purchase",
  "customer_return",
  "transfer_in",
  "opening_balance",
] as const;
export type StockInType = (typeof STOCK_IN_TYPES)[number];

export const STOCK_OUT_TYPES = [
  "credit_sale",
  "cash_sale",
  "sample",
  "transfer_out",
  "delivery",
] as const;
export type StockOutType = (typeof STOCK_OUT_TYPES)[number];

/** Labels for delivery-staff vehicle types (see `deliveries/schemas/delivery.schema.ts`). */
export const VEHICLE_TYPE_LABELS: Record<string, string> = {
  motorbike: "Motorbike",
  van: "Van",
  truck: "Truck",
  car: "Car",
  bicycle: "Bicycle",
  on_foot: "On foot",
};

export const MOVEMENT_STATUSES = ["pending", "completed", "cancelled"] as const;
export type MovementStatus = (typeof MOVEMENT_STATUSES)[number];

export const DELIVERY_STATUSES = [
  "pending",
  "assigned",
  "in_transit",
  "delivered",
  "failed",
  "cancelled",
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

/** Allowed transitions used by the delivery status control. */
export const DELIVERY_STATUS_FLOW: Record<DeliveryStatus, DeliveryStatus[]> = {
  pending: ["assigned", "cancelled"],
  assigned: ["in_transit", "cancelled"],
  in_transit: ["delivered", "failed"],
  delivered: [],
  failed: ["assigned", "cancelled"],
  cancelled: [],
};

export const VERIFICATION_STATUSES = ["draft", "reviewed", "approved", "cancelled"] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const VERIFICATION_TYPES = [
  "stock_in",
  "stock_out",
  "delivery",
  "adjustment",
  "reservation",
] as const;
export type VerificationType = (typeof VERIFICATION_TYPES)[number];

export const RESERVATION_STATUSES = ["active", "fulfilled", "cancelled", "expired"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const ADJUSTMENT_STATUSES = ["draft", "approved", "cancelled"] as const;
export type AdjustmentStatus = (typeof ADJUSTMENT_STATUSES)[number];

export const ADJUSTMENT_TYPES = ["increase", "decrease"] as const;
export type AdjustmentType = (typeof ADJUSTMENT_TYPES)[number];

export const ADJUSTMENT_REASONS = [
  "damage",
  "loss",
  "expiry",
  "count_error",
  "theft",
  "return_to_supplier",
  "other",
] as const;
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

export const DAMAGED_STATUSES = ["pending", "approved", "rejected", "disposed"] as const;
export type DamagedStatus = (typeof DAMAGED_STATUSES)[number];

export const DAMAGED_CAUSES = [
  "damaged_in_transit",
  "expired",
  "broken",
  "spoiled",
  "water_damage",
  "other",
] as const;
export type DamagedCause = (typeof DAMAGED_CAUSES)[number];

export const DISPOSAL_METHODS = [
  "written_off",
  "returned_to_supplier",
  "destroyed",
  "sold_as_is",
] as const;
export type DisposalMethod = (typeof DISPOSAL_METHODS)[number];

export const NOTIFICATION_TYPES = [
  "stock_in", "stock_out", "new_product", "damaged_product", "transfer_received",
  "low_stock",
  "out_of_stock",
  "delivery",
  "verification",
  "reservation",
  "adjustment",
  "system",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const ACTIVITY_ACTIONS = [
  "create",
  "update",
  "delete",
  "login",
  "logout",
  "approve",
  "reject",
  "cancel",
  "fulfill",
  "dispose",
  "status_change",
  "export",
] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const INVENTORY_MOVEMENT_TYPES = [
  "stock_in",
  "stock_out",
  "adjustment",
  "reservation",
  "damage",
  "opening_balance",
  "return",
] as const;
export type InventoryMovementType = (typeof INVENTORY_MOVEMENT_TYPES)[number];

export const INVENTORY_STATUSES = ["in_stock", "low_stock", "out_of_stock"] as const;
export type InventoryStatus = (typeof INVENTORY_STATUSES)[number];

export const PRODUCT_UNITS = [
  "pcs",
  "box",
  "pack",
  "kg",
  "g",
  "l",
  "ml",
  "bag",
  "carton",
  "bottle",
  "jar",
  "can",
  "dozen",
  "tray",
  "roll",
  "set",
] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export const STORAGE_LOCATIONS = [
  "Main Warehouse",
  "Store Front",
  "Cold Room",
  "Backup Storage",
] as const;

export const SUPPLIERS = [
  "Nairobi Wholesale Distributors",
  "Hargeisa Trading Co.",
  "Berbera Imports Ltd.",
  "East Africa Foods",
  "Gulf General Merchandise",
  "Local Farm Collective",
] as const;

export const REPORT_TYPES = [
  "inventory",
  "stock_in",
  "stock_out",
  "transfers",
  "deliveries",
  "verification",
  "adjustments",
  "damaged_products",
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

/* Labels ----------------------------------------------------------------- */
export const ENTITY_STATUS_LABELS: Record<EntityStatusValue, string> = {
  active: "Active",
  inactive: "Inactive",
};

export const USER_STATUS_LABELS: Record<UserStatusValue, string> = {
  active: "Active",
  inactive: "Inactive",
  suspended: "Suspended",
};

export const STOCK_IN_TYPE_LABELS: Record<StockInType, string> = {
  purchase: "New Stock",
  customer_return: "Customer Return",
  transfer_in: "Transfer In",
  opening_balance: "Opening Balance",
};

export const STOCK_OUT_TYPE_LABELS: Record<StockOutType, string> = {
  credit_sale: "Customer Order",
  cash_sale: "Cash Customer",
  sample: "Gift",
  transfer_out: "Transfer Out",
  delivery: "Delivery",
};

export const MOVEMENT_STATUS_LABELS: Record<MovementStatus, string> = {
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending: "Pending",
  assigned: "Assigned",
  in_transit: "In Transit",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  draft: "Draft", reviewed: "Reviewed", approved: "Approved", cancelled: "Cancelled",
};

export const VERIFICATION_TYPE_LABELS: Record<VerificationType, string> = {
  stock_in: "Stock In",
  stock_out: "Stock Out",
  delivery: "Delivery",
  adjustment: "Adjustment",
  reservation: "Reservation",
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  active: "Active",
  fulfilled: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

export const ADJUSTMENT_STATUS_LABELS: Record<AdjustmentStatus, string> = {
  draft: "Draft", approved: "Approved", cancelled: "Cancelled",
};

export const ADJUSTMENT_TYPE_LABELS: Record<AdjustmentType, string> = {
  increase: "Increase",
  decrease: "Decrease",
};

export const ADJUSTMENT_REASON_LABELS: Record<AdjustmentReason, string> = {
  damage: "Damage",
  loss: "Loss",
  expiry: "Expiry",
  count_error: "Count Error",
  theft: "Theft",
  return_to_supplier: "Return to Supplier",
  other: "Other",
};

export const DAMAGED_STATUS_LABELS: Record<DamagedStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  disposed: "Disposed",
};

export const DAMAGED_CAUSE_LABELS: Record<DamagedCause, string> = {
  damaged_in_transit: "Damaged in Transit",
  expired: "Expired",
  broken: "Broken",
  spoiled: "Spoiled",
  water_damage: "Water Damage",
  other: "Other",
};

export const DISPOSAL_METHOD_LABELS: Record<DisposalMethod, string> = {
  written_off: "Written Off",
  returned_to_supplier: "Returned to Supplier",
  destroyed: "Destroyed",
  sold_as_is: "Sold As-Is",
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  stock_in: "Stock In", stock_out: "Stock Out", new_product: "New product", damaged_product: "Damage", transfer_received: "Transfer received",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
  delivery: "Delivery",
  verification: "Verification",
  reservation: "Reservation",
  adjustment: "Adjustment",
  system: "System",
};

export const ACTIVITY_ACTION_LABELS: Record<ActivityAction, string> = {
  create: "Created",
  update: "Updated",
  delete: "Deleted",
  login: "Signed in",
  logout: "Signed out",
  approve: "Approved",
  reject: "Rejected",
  cancel: "Cancelled",
  fulfill: "Fulfilled",
  dispose: "Disposed",
  status_change: "Status changed",
  export: "Exported",
};

export const INVENTORY_MOVEMENT_TYPE_LABELS: Record<InventoryMovementType, string> = {
  stock_in: "Stock In",
  stock_out: "Stock Out",
  adjustment: "Adjustment",
  reservation: "Reservation",
  damage: "Damage",
  opening_balance: "Opening Balance",
  return: "Return",
};

export const INVENTORY_STATUS_LABELS: Record<InventoryStatus, string> = {
  in_stock: "In Stock",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
};

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  inventory: "Inventory Report",
  stock_in: "Stock In Report",
  stock_out: "Stock Out Report",
  transfers: "Transfer Report",
  deliveries: "Deliveries Report",
  verification: "Verification Report",
  adjustments: "Adjustments Report",
  damaged_products: "Damaged Products Report",
};

export const REPORT_TYPE_DESCRIPTIONS: Record<ReportType, string> = {
  inventory: "Current stock levels, valuation and status per product.",
  stock_in: "All goods received within the selected period.",
  transfers: "Incoming and outgoing stock transfers.",
  stock_out: "All goods issued within the selected period.",
  deliveries: "Delivery performance, status and staff workload.",
  verification: "Verification queue outcomes and reviewer activity.",
  adjustments: "Stock adjustments requested and approved.",
  damaged_products: "Damaged, expired and written-off products.",
};

/** Returns the human label for an enum value, falling back to a humanized key. */
export function labelOf(labels: Record<string, string>, value: string | null | undefined): string {
  if (!value) return "—";
  return labels[value] ?? value;
}

/** Builds select options from a label record (preserving declaration order). */
export function optionsFromLabels(labels: Record<string, string>): { value: string; label: string }[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}
