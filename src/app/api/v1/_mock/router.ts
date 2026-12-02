/**
 * Mock API router: generic CRUD over the in-memory DB plus the handful of
 * resource-specific endpoints (auth, dashboard, workflow actions, reports…).
 *
 * Kept free of Next.js imports so it can be unit-tested in isolation.
 */
import { format, subDays } from "date-fns";

import {
  DELIVERY_STATUS_FLOW,
  INVENTORY_STATUS_LABELS,
  MOVEMENT_STATUS_LABELS,
  STOCK_IN_TYPE_LABELS,
  STOCK_OUT_TYPE_LABELS,
  VERIFICATION_TYPE_LABELS,
  ADJUSTMENT_STATUS_LABELS,
  DAMAGED_STATUS_LABELS,
  RESERVATION_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
  REPORT_TYPES,
  type ReportType,
} from "@/lib/constants";
import { PERMISSION_MODULES, parsePermission } from "@/lib/permissions";
import { compareValues, getPath, slugify } from "@/lib/utils";
import type { InventoryMovementType } from "@/lib/constants";

import { db as defaultDb, type MockDb, type MockProduct, type MockUser } from "./db";
import type { Category } from "@/features/categories/types/category.types";
import type { Product } from "@/features/products/types/product.types";
import type { Customer } from "@/features/customers/types/customer.types";
import type { Role } from "@/features/roles/types/role.types";
import type { StockInRecord } from "@/features/stock-in/types/stock-in.types";
import type { StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import type { Delivery, DeliveryStaff } from "@/features/deliveries/types/delivery.types";
import type { Verification } from "@/features/verification/types/verification.types";
import type { Reservation } from "@/features/reservations/types/reservation.types";
import type { Adjustment } from "@/features/adjustments/types/adjustment.types";
import type { DamagedProduct } from "@/features/damaged-products/types/damaged-product.types";
import type { AppNotification } from "@/features/notifications/types/notification.types";
import type { ActivityLog } from "@/features/activity-logs/types/activity-log.types";
import type { InventoryItem, InventoryMovement } from "@/features/inventory/types/inventory.types";
import type { PermissionGroup, PermissionRecord } from "@/features/permissions/types/permission.types";
import type { ReportColumn, ReportResult } from "@/features/reports/types/report.types";
import type { ReportRecord, SummaryItem } from "@/types/common.types";

/* ------------------------------------------------------------------ */
/* Types & helpers                                                     */
/* ------------------------------------------------------------------ */

export interface MockRequest {
  method: string;
  /** Path after `/api/v1`, e.g. `products/prd_001`. */
  path: string;
  searchParams: URLSearchParams;
  body: unknown;
  token: string | null;
}

export interface MockResponse {
  status: number;
  body: unknown;
}

interface Ctx {
  req: MockRequest;
  db: MockDb;
  user: MockUser | null;
  segments: string[];
}

type Handler = (ctx: Ctx) => MockResponse;

const ok = <T>(data: T, message?: string, status = 200): MockResponse => ({
  status,
  body: { success: true, data, ...(message ? { message } : {}) },
});
const created = <T>(data: T, message = "Created successfully"): MockResponse => ok(data, message, 201);
const message = (text: string, status = 200): MockResponse => ({ status, body: { success: true, message: text } });
const fail = (status: number, text: string, code = "ERROR", details?: Record<string, string[]>): MockResponse => ({
  status,
  body: { success: false, message: text, code, ...(details ? { details } : {}) },
});
const notFound = (what = "Resource") => fail(404, `${what} not found.`, "NOT_FOUND");
const badRequest = (text: string, details?: Record<string, string[]>) => fail(400, text, "BAD_REQUEST", details);

const asRecord = (body: unknown): Record<string, unknown> =>
  body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};

const str = (v: unknown): string | null => (v === undefined || v === null || v === "" ? null : String(v));
const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === "number" ? v : Number.parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : fallback;
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const nowIso = () => new Date().toISOString();
const nextId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
const dateOnly = (iso: string) => iso.slice(0, 10);

const RESERVED_PARAMS = new Set(["page", "limit", "search", "sortBy", "sortOrder", "from", "to", "days", "enabled"]);

interface PaginateConfig<T> {
  searchFields: string[];
  dateField?: string;
  defaultSort?: { key: string; order: "asc" | "desc" };
  extraFilter?: (item: T, key: string, value: string) => boolean | undefined;
}

function paginate<T>(items: T[], params: URLSearchParams, cfg: PaginateConfig<T>) {
  let list = items;
  const search = params.get("search")?.trim().toLowerCase();
  if (search) {
    list = list.filter((item) =>
      cfg.searchFields.some((field) => String(getPath(item, field) ?? "").toLowerCase().includes(search)),
    );
  }
  for (const [key, value] of params.entries()) {
    if (RESERVED_PARAMS.has(key) || !value || value === "all") continue;
    list = list.filter((item) => {
      const extra = cfg.extraFilter?.(item, key, value);
      if (extra !== undefined) return extra;
      const current = getPath(item, key);
      if (typeof current === "boolean") return String(current) === value;
      return String(current ?? "") === value;
    });
  }
  const dateField = cfg.dateField ?? "createdAt";
  const from = params.get("from");
  const to = params.get("to");
  if (from || to) {
    const fromTs = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
    const toTs = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity;
    list = list.filter((item) => {
      const raw = getPath(item, dateField);
      const ts = raw ? new Date(String(raw)).getTime() : NaN;
      return Number.isNaN(ts) || (ts >= fromTs && ts <= toTs);
    });
  }
  const sortBy = params.get("sortBy");
  const sortKey = sortBy ?? cfg.defaultSort?.key ?? dateField;
  const sortOrder = (sortBy ? params.get("sortOrder") : cfg.defaultSort?.order) ?? "desc";
  list = [...list].sort((a, b) => {
    const result = compareValues(getPath(a, sortKey), getPath(b, sortKey));
    return sortOrder === "asc" ? result : -result;
  });
  const page = Math.max(1, num(params.get("page"), 1));
  const limit = Math.min(200, Math.max(1, num(params.get("limit"), 10)));
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    data: list.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 },
  };
}

const listResponse = <T>(result: { data: T[]; meta: unknown }): MockResponse => ({
  status: 200,
  body: { success: true, ...result },
});

/* ------------------------------------------------------------------ */
/* Domain helpers                                                      */
/* ------------------------------------------------------------------ */

function stockStatus(quantity: number, minStockLevel: number): InventoryItem["status"] {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= minStockLevel) return "low_stock";
  return "in_stock";
}

function toInventoryItem(product: MockProduct, movements: InventoryMovement[]): InventoryItem {
  return {
    id: product.id,
    productId: product.id,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode ?? null,
    categoryId: product.categoryId,
    category: product.category?.name ?? null,
    unit: product.unit,
    quantity: product.quantity,
    minStockLevel: product.minStockLevel,
    reorderQuantity: product.reorderQuantity,
    costPrice: product.costPrice,
    sellingPrice: product.sellingPrice,
    stockValue: round2(product.quantity * product.costPrice),
    status: stockStatus(product.quantity, product.minStockLevel),
    location: product.location ?? null,
    supplier: product.supplier ?? null,
    lastMovementAt: movements.find((m) => m.productId === product.id)?.createdAt ?? null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function toPublicUser(user: MockUser) {
  const { password: _password, ...rest } = user;
  return rest;
}

function logActivity(d: MockDb, user: MockUser | null, action: ActivityLog["action"], entity: string, entityId: string | null, description: string) {
  d.activityLogs.unshift({
    id: nextId("log"),
    userId: user?.id ?? null,
    userName: user?.name ?? "System",
    action,
    entity,
    entityId,
    description,
    ipAddress: "127.0.0.1",
    userAgent: "mock",
    createdAt: nowIso(),
  });
}

function pushMovement(d: MockDb, product: MockProduct, type: InventoryMovementType, signedQty: number, reference: string | null, user: MockUser | null, note: string | null = null) {
  const balanceAfter = product.quantity;
  d.movements.unshift({
    id: nextId("mv"),
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    type,
    quantity: signedQty,
    balanceAfter,
    reference,
    note,
    location: product.location ?? null,
    userName: user?.name ?? "System",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
}

function notify(d: MockDb, type: AppNotification["type"], title: string, text: string, link: string | null = null) {
  d.notifications.unshift({ id: nextId("ntf"), title, message: text, type, read: false, link, actor: null, createdAt: nowIso(), updatedAt: nowIso() });
}

function parseToken(token: string | null): MockUser | null {
  if (!token) return null;
  const match = token.match(/^mock-(.+?)-[a-z0-9]+$/i);
  if (!match) return null;
  return defaultDb.users.find((u) => u.id === match[1]) ?? null;
}

function ref(d: MockDb, prefix: string) {
  d.counters[prefix] = (d.counters[prefix] ?? 0) + 1;
  return `${prefix}-${String(d.counters[prefix]).padStart(5, "0")}`;
}

function inRange(iso: string | null | undefined, from: string | null, to: string | null): boolean {
  if (!iso) return false;
  const day = dateOnly(iso);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Generic resources                                                   */
/* ------------------------------------------------------------------ */

interface ResourceConfig<T> {
  collection: (d: MockDb) => T[];
  searchFields: string[];
  dateField?: string;
  defaultSort?: { key: string; order: "asc" | "desc" };
  idField?: keyof T & string;
  readOnly?: boolean;
  extraFilter?: (item: T, key: string, value: string) => boolean | undefined;
  toPublic?: (item: T) => unknown;
  /** Return an error message to reject the mutation. */
  validate?: (body: Record<string, unknown>, item: T | null, ctx: Ctx) => string | null;
  beforeSave?: (item: T, body: Record<string, unknown>, ctx: Ctx, isNew: boolean) => void;
  afterSave?: (item: T, body: Record<string, unknown>, ctx: Ctx, isNew: boolean) => void;
  afterDelete?: (item: T, ctx: Ctx) => void;
}

type AnyRecord = Record<string, unknown>;

function resourceKey(segments: string[]): { key: string; rest: string[] } {
  if (segments[0] === "deliveries" && segments[1] === "delivery-staff") {
    return { key: "delivery-staff", rest: segments.slice(2) };
  }
  return { key: segments[0] ?? "", rest: segments.slice(1) };
}

const RESOURCES: Record<string, ResourceConfig<AnyRecord>> = {
  categories: {
    collection: (d) => d.categories as unknown as AnyRecord[],
    searchFields: ["name", "slug", "description"],
    defaultSort: { key: "name", order: "asc" },
    validate: (body, item, ctx) => {
      const name = str(body.name)?.toLowerCase();
      if (!name) return "Name is required.";
      const duplicate = ctx.db.categories.find((c) => c.name.toLowerCase() === name && c.id !== (item as unknown as Category | null)?.id);
      return duplicate ? "A category with this name already exists." : null;
    },
    beforeSave: (item, body, _ctx, isNew) => {
      const category = item as unknown as Category;
      category.name = String(body.name ?? category.name);
      category.slug = slugify(category.name);
      category.description = str(body.description) ?? category.description ?? null;
      category.status = (str(body.status) as Category["status"]) ?? category.status ?? "active";
      if (isNew) {
        category.id = nextId("cat");
        category.productCount = 0;
        category.createdAt = nowIso();
      }
      category.updatedAt = nowIso();
    },
  },
  products: {
    collection: (d) => d.products as unknown as AnyRecord[],
    searchFields: ["name", "sku", "barcode", "category.name", "supplier"],
    extraFilter: (item, key, value) => {
      if (key === "stockStatus") {
        const p = item as unknown as Product;
        return stockStatus(p.quantity, p.minStockLevel) === value;
      }
      return undefined;
    },
    validate: (body, item, ctx) => {
      if (body.name !== undefined && String(body.name ?? "").trim().length < 2) return "Product name must be at least 2 characters.";
      const sku = str(body.sku)?.toUpperCase();
      if (sku) {
        const duplicate = ctx.db.products.find((p) => p.sku.toUpperCase() === sku && p.id !== (item as unknown as Product | null)?.id);
        if (duplicate) return `SKU ${sku} is already used by ${duplicate.name}.`;
      }
      if (body.categoryId && !ctx.db.categories.some((c) => c.id === body.categoryId)) return "Selected category does not exist.";
      return null;
    },
    beforeSave: (item, body, _ctx, isNew) => {
      const product = item as unknown as Product;
      if (isNew) {
        product.id = nextId("prd");
        product.createdAt = nowIso();
      }
      for (const key of ["name", "sku", "barcode", "description", "unit", "location", "supplier", "categoryId"] as const) {
        if (body[key] !== undefined) (product as unknown as AnyRecord)[key] = body[key] === "" ? null : body[key];
      }
      for (const key of ["costPrice", "sellingPrice", "quantity", "minStockLevel", "reorderQuantity"] as const) {
        if (body[key] !== undefined) (product as unknown as AnyRecord)[key] = num(body[key], 0);
      }
      if (body.status !== undefined) product.status = str(body.status) as Product["status"];
      // Products are created with name/category/unit/min stock/status only — internal fields get defaults.
      product.quantity ??= 0;
      product.costPrice ??= 0;
      product.sellingPrice ??= 0;
      product.sku ??= `PRD-${product.id.slice(-6).toUpperCase()}`;
      if (product.categoryId) {
        product.category = ctx_ref(product.categoryId);
      }
      product.barcode ??= null;
      product.description ??= null;
      product.imageUrl ??= null;
      product.location ??= null;
      product.supplier ??= null;
      product.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const product = item as unknown as Product;
      for (const category of ctx.db.categories) {
        category.productCount = ctx.db.products.filter((p) => p.categoryId === category.id).length;
      }
      logActivity(ctx.db, ctx.user, isNew ? "create" : "update", "product", product.id, `${isNew ? "Created" : "Updated"} product ${product.name} (${product.sku})`);
    },
    afterDelete: (item, ctx) => {
      const product = item as unknown as Product;
      logActivity(ctx.db, ctx.user, "delete", "product", product.id, `Deleted product ${product.name}`);
    },
  },
  customers: {
    collection: (d) => d.customers as unknown as AnyRecord[],
    searchFields: ["name", "email", "phone", "city", "country"],
    defaultSort: { key: "name", order: "asc" },
    beforeSave: (item, body, _ctx, isNew) => {
      const customer = item as unknown as Customer;
      if (isNew) {
        customer.id = nextId("cus");
        customer.createdAt = nowIso();
        customer.totalOrders = 0;
        customer.outstandingBalance = 0;
        customer.lastOrderAt = null;
      }
      for (const key of ["name", "email", "phone", "address", "city", "country", "notes"] as const) {
        if (body[key] !== undefined) (customer as unknown as AnyRecord)[key] = body[key] === "" ? null : body[key];
      }
      if (body.type !== undefined) customer.type = str(body.type) as Customer["type"];
      if (body.status !== undefined) customer.status = str(body.status) as Customer["status"];
      customer.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const customer = item as unknown as Customer;
      logActivity(ctx.db, ctx.user, isNew ? "create" : "update", "customer", customer.id, `${isNew ? "Created" : "Updated"} customer ${customer.name}`);
    },
    afterDelete: (item, ctx) => {
      const customer = item as unknown as Customer;
      logActivity(ctx.db, ctx.user, "delete", "customer", customer.id, `Deleted customer ${customer.name}`);
    },
  },
  users: {
    collection: (d) => d.users as unknown as AnyRecord[],
    searchFields: ["name", "email", "phone", "role.name"],
    extraFilter: (item, key, value) => {
      if (key === "roleId") return (item as unknown as MockUser).roleId === value;
      return undefined;
    },
    toPublic: (item) => toPublicUser(item as unknown as MockUser),
    validate: (body, item, ctx) => {
      const email = str(body.email)?.toLowerCase();
      if (email) {
        const dup = ctx.db.users.find((u) => u.email.toLowerCase() === email && u.id !== (item as unknown as MockUser | null)?.id);
        if (dup) return "A user with this email already exists.";
      }
      if (body.roleId && !ctx.db.roles.some((r) => r.id === body.roleId)) return "Selected role does not exist.";
      return null;
    },
    beforeSave: (item, body, ctx, isNew) => {
      const user = item as unknown as MockUser;
      if (isNew) {
        user.id = nextId("usr");
        user.createdAt = nowIso();
        user.lastLoginAt = null;
        user.avatarUrl = null;
      }
      if (body.name !== undefined) user.name = String(body.name);
      if (body.email !== undefined) user.email = String(body.email);
      if (body.phone !== undefined) user.phone = str(body.phone);
      if (body.roleId !== undefined) {
        user.roleId = String(body.roleId);
        const role = ctx.db.roles.find((r) => r.id === user.roleId);
        user.role = role ? { id: role.id, name: role.name } : user.role;
      }
      if (body.status !== undefined) user.status = str(body.status) as MockUser["status"];
      if (body.password) user.password = String(body.password);
      user.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const user = item as unknown as MockUser;
      logActivity(ctx.db, ctx.user, isNew ? "create" : "update", "user", user.id, `${isNew ? "Created" : "Updated"} user ${user.name} (${user.role.name})`);
    },
    afterDelete: (item, ctx) => {
      const user = item as unknown as MockUser;
      logActivity(ctx.db, ctx.user, "delete", "user", user.id, `Deleted user ${user.name}`);
    },
  },
  roles: {
    collection: (d) => d.roles as unknown as AnyRecord[],
    searchFields: ["name", "description"],
    defaultSort: { key: "name", order: "asc" },
    validate: (body, item, ctx) => {
      const name = str(body.name)?.toLowerCase();
      if (!name) return "Name is required.";
      const dup = ctx.db.roles.find((r) => r.name.toLowerCase() === name && r.id !== (item as unknown as Role | null)?.id);
      return dup ? "A role with this name already exists." : null;
    },
    beforeSave: (item, body, _ctx, isNew) => {
      const role = item as unknown as Role;
      if (isNew) {
        role.id = nextId("role");
        role.createdAt = nowIso();
        role.isSystem = false;
        role.userCount = 0;
        role.permissions = [];
      }
      if (body.name !== undefined) role.name = String(body.name);
      if (body.description !== undefined) role.description = str(body.description);
      if (Array.isArray(body.permissions)) role.permissions = body.permissions.map(String);
      role.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const role = item as unknown as Role;
      logActivity(ctx.db, ctx.user, isNew ? "create" : "update", "role", role.id, `${isNew ? "Created" : "Updated"} role ${role.name}`);
    },
  },
  "stock-in": {
    collection: (d) => d.stockIns as unknown as AnyRecord[],
    searchFields: ["reference", "product.name", "sku", "supplierName", "invoiceNumber", "customer.name"],
    dateField: "receivedAt",
    validate: (body, _item, ctx) => {
      const product = ctx.db.products.find((p) => p.id === body.productId);
      if (!product) return "Select a valid product.";
      if (num(body.quantity) <= 0) return "Quantity must be greater than zero.";
      return null;
    },
    beforeSave: (item, body, ctx, isNew) => {
      const record = item as unknown as StockInRecord;
      const product = ctx.db.products.find((p) => p.id === (body.productId ?? record.productId))!;
      if (isNew) {
        record.id = nextId("stk");
        record.reference = ref(ctx.db, "SI");
        record.createdAt = nowIso();
      }
      record.type = (str(body.type) as StockInRecord["type"]) ?? record.type ?? "purchase";
      record.productId = product.id;
      record.product = { id: product.id, name: product.name };
      record.sku = product.sku;
      record.unit = product.unit;
      record.quantity = num(body.quantity, record.quantity ?? 0);
      record.unitCost = body.unitCost !== undefined ? num(body.unitCost, 0) : (record.unitCost ?? product.costPrice);
      record.totalCost = round2(record.quantity * record.unitCost);
      for (const key of ["supplierName", "sourceLocation", "destinationLocation", "invoiceNumber", "note"] as const) {
        if (body[key] !== undefined) (record as unknown as AnyRecord)[key] = str(body[key]);
      }
      if (body.customerId !== undefined) {
        record.customerId = str(body.customerId);
        const customer = ctx.db.customers.find((c) => c.id === record.customerId);
        record.customer = customer ? { id: customer.id, name: customer.name } : null;
      }
      record.status = (str(body.status) as StockInRecord["status"]) ?? record.status ?? "completed";
      record.receivedBy = ctx.user?.name ?? record.receivedBy ?? "System";
      record.receivedAt = str(body.receivedAt) ?? record.receivedAt ?? nowIso();
      record.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const record = item as unknown as StockInRecord;
      if (!isNew) return;
      const product = ctx.db.products.find((p) => p.id === record.productId)!;
      if (record.status === "completed") {
        product.quantity += record.quantity;
        product.updatedAt = nowIso();
        pushMovement(ctx.db, product, record.type === "customer_return" ? "return" : record.type === "opening_balance" ? "opening_balance" : "stock_in", record.quantity, record.reference, ctx.user);
        if (product.quantity > 0 && product.quantity - record.quantity <= product.minStockLevel) {
          /* restocked — nothing to do */
        }
      }
      logActivity(ctx.db, ctx.user, "create", "stock_in", record.id, `Received ${record.quantity} ${record.unit} of ${product.name} (${record.reference})`);
    },
  },
  "stock-out": {
    collection: (d) => d.stockOuts as unknown as AnyRecord[],
    searchFields: ["reference", "product.name", "sku", "customer.name", "customerName", "destination"],
    dateField: "issuedAt",
    validate: (body, _item, ctx) => {
      const product = ctx.db.products.find((p) => p.id === body.productId);
      if (!product) return "Select a valid product.";
      const qty = num(body.quantity);
      if (qty <= 0) return "Quantity must be greater than zero.";
      if (qty > product.quantity) return `Insufficient stock for ${product.name}: only ${product.quantity} ${product.unit} available.`;
      return null;
    },
    beforeSave: (item, body, ctx, isNew) => {
      const record = item as unknown as StockOutRecord;
      const product = ctx.db.products.find((p) => p.id === (body.productId ?? record.productId))!;
      if (isNew) {
        record.id = nextId("sto");
        record.reference = ref(ctx.db, "SO");
        record.createdAt = nowIso();
      }
      record.type = (str(body.type) as StockOutRecord["type"]) ?? record.type ?? "credit_sale";
      record.productId = product.id;
      record.product = { id: product.id, name: product.name };
      record.sku = product.sku;
      record.unit = product.unit;
      record.quantity = num(body.quantity, record.quantity ?? 0);
      record.unitPrice = body.unitPrice !== undefined && body.unitPrice !== null && body.unitPrice !== "" ? num(body.unitPrice, 0) : record.type === "sample" ? null : (record.unitPrice ?? product.sellingPrice);
      record.totalAmount = record.unitPrice === null ? null : round2(record.unitPrice * record.quantity);
      for (const key of ["customerName", "destination", "note"] as const) {
        if (body[key] !== undefined) (record as unknown as AnyRecord)[key] = str(body[key]);
      }
      if (body.customerId !== undefined) {
        record.customerId = str(body.customerId);
        const customer = ctx.db.customers.find((c) => c.id === record.customerId);
        record.customer = customer ? { id: customer.id, name: customer.name } : null;
        if (customer && !record.destination && record.type !== "transfer_out") record.destination = `${customer.address ?? ""}, ${customer.city ?? ""}`.replace(/^,\s*/, "") || null;
      }
      if (body.deliveryStaffId !== undefined) {
        record.deliveryStaffId = str(body.deliveryStaffId);
        const staff = ctx.db.deliveryStaff.find((s) => s.id === record.deliveryStaffId);
        record.deliveryStaff = staff ? { id: staff.id, name: staff.name } : null;
      }
      record.status = (str(body.status) as StockOutRecord["status"]) ?? record.status ?? "completed";
      record.createdBy = ctx.user?.name ?? record.createdBy ?? "System";
      record.issuedAt = str(body.issuedAt) ?? record.issuedAt ?? nowIso();
      record.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const record = item as unknown as StockOutRecord;
      if (!isNew) return;
      const product = ctx.db.products.find((p) => p.id === record.productId)!;
      if (record.status === "completed") {
        product.quantity = Math.max(0, product.quantity - record.quantity);
        product.updatedAt = nowIso();
        pushMovement(ctx.db, product, "stock_out", -record.quantity, record.reference, ctx.user);
        if (product.quantity <= 0) notify(ctx.db, "out_of_stock", `Out of stock: ${product.name}`, `${product.name} (${product.sku}) has reached zero quantity after ${record.reference}.`, `/inventory/${product.id}`);
        else if (product.quantity <= product.minStockLevel) notify(ctx.db, "low_stock", `Low stock: ${product.name}`, `Only ${product.quantity} ${product.unit} left after ${record.reference} (min ${product.minStockLevel}).`, `/inventory/${product.id}`);
      }
      if (record.type === "delivery" && record.customerId && record.deliveryStaffId) {
        const customer = ctx.db.customers.find((c) => c.id === record.customerId)!;
        const staff = ctx.db.deliveryStaff.find((s) => s.id === record.deliveryStaffId)!;
        const delivery: Delivery = {
          id: nextId("dlv"),
          reference: ref(ctx.db, "DLV"),
          stockOutId: record.id,
          customerId: customer.id,
          customer: { id: customer.id, name: customer.name, phone: customer.phone },
          customerAddress: record.destination,
          deliveryStaffId: staff.id,
          deliveryStaff: { id: staff.id, name: staff.name, phone: staff.phone },
          items: [{ id: nextId("it"), productId: product.id, productName: product.name, sku: product.sku, quantity: record.quantity, unit: record.unit }],
          totalItems: record.quantity,
          status: "assigned",
          scheduledAt: nowIso(),
          deliveredAt: null,
          failedReason: null,
          note: record.note,
          createdBy: record.createdBy,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        ctx.db.deliveries.unshift(delivery);
        record.deliveryId = delivery.id;
        staff.activeDeliveries += 1;
      }
      if (record.customerId && record.type === "credit_sale") {
        const customer = ctx.db.customers.find((c) => c.id === record.customerId);
        if (customer) {
          customer.totalOrders += 1;
          customer.outstandingBalance = round2(customer.outstandingBalance + (record.totalAmount ?? 0));
          customer.lastOrderAt = record.issuedAt;
        }
      }
      logActivity(ctx.db, ctx.user, "create", "stock_out", record.id, `Issued ${record.quantity} ${record.unit} of ${product.name} (${record.reference})`);
    },
  },
  "delivery-staff": {
    collection: (d) => d.deliveryStaff as unknown as AnyRecord[],
    searchFields: ["name", "phone", "email", "vehiclePlate"],
    defaultSort: { key: "name", order: "asc" },
    beforeSave: (item, body, _ctx, isNew) => {
      const staff = item as unknown as DeliveryStaff;
      if (isNew) {
        staff.id = nextId("dst");
        staff.createdAt = nowIso();
        staff.activeDeliveries = 0;
        staff.totalDelivered = 0;
        staff.avatarUrl = null;
      }
      for (const key of ["name", "phone", "email", "vehicleType", "vehiclePlate"] as const) {
        if (body[key] !== undefined) (staff as unknown as AnyRecord)[key] = body[key] === "" ? null : body[key];
      }
      if (body.status !== undefined) staff.status = str(body.status) as DeliveryStaff["status"];
      staff.updatedAt = nowIso();
    },
    afterSave: (item, _body, ctx, isNew) => {
      const staff = item as unknown as DeliveryStaff;
      logActivity(ctx.db, ctx.user, isNew ? "create" : "update", "delivery_staff", staff.id, `${isNew ? "Added" : "Updated"} delivery staff ${staff.name}`);
    },
    afterDelete: (item, ctx) => {
      const staff = item as unknown as DeliveryStaff;
      logActivity(ctx.db, ctx.user, "delete", "delivery_staff", staff.id, `Removed delivery staff ${staff.name}`);
    },
  },
  deliveries: {
    collection: (d) => d.deliveries as unknown as AnyRecord[],
    searchFields: ["reference", "customer.name", "customer.phone", "deliveryStaff.name"],
    dateField: "scheduledAt",
    readOnly: true,
  },
  verification: {
    collection: (d) => d.verifications as unknown as AnyRecord[],
    searchFields: ["reference", "relatedReference", "type", "items.productName"],
    defaultSort: { key: "createdAt", order: "desc" },
    readOnly: true,
  },
  reservations: {
    collection: (d) => d.reservations as unknown as AnyRecord[],
    searchFields: ["reference", "product.name", "customer.name", "sku"],
    dateField: "reservedAt",
    readOnly: true,
  },
  adjustments: {
    collection: (d) => d.adjustments as unknown as AnyRecord[],
    searchFields: ["reference", "product.name", "sku", "reason"],
    readOnly: true,
  },
  "damaged-products": {
    collection: (d) => d.damagedProducts as unknown as AnyRecord[],
    searchFields: ["reference", "product.name", "sku", "cause", "location"],
    readOnly: true,
  },
  notifications: {
    collection: (d) => d.notifications as unknown as AnyRecord[],
    searchFields: ["title", "message"],
    readOnly: true,
  },
  "activity-logs": {
    collection: (d) => d.activityLogs as unknown as AnyRecord[],
    searchFields: ["description", "userName", "entity", "action"],
    readOnly: true,
  },
  inventory: {
    collection: (d) => d.products.map((p) => toInventoryItem(p, d.movements)) as unknown as AnyRecord[],
    searchFields: ["name", "sku", "category", "location", "supplier"],
    idField: "productId",
    readOnly: true,
    extraFilter: (item, key, value) => {
      if (key === "status" || key === "stockStatus") return (item as unknown as InventoryItem).status === value;
      return undefined;
    },
  },
};

/** Small indirection so the products resource can resolve category names. */
function ctx_ref(categoryId: string) {
  const category = defaultDb.categories.find((c) => c.id === categoryId);
  return category ? { id: category.id, name: category.name } : undefined;
}

function handleResource(ctx: Ctx): MockResponse {
  const { req, db, segments } = ctx;
  const { key, rest } = resourceKey(segments);
  const config = RESOURCES[key];
  if (!config) return notFound(`Unknown resource "${key}"`);

  const idValue = rest[0];
  const idField = config.idField ?? "id";

  if (rest.length === 0) {
    if (req.method === "GET") {
      const result = paginate(config.collection(db), req.searchParams, config as PaginateConfig<AnyRecord>);
      const data = config.toPublic ? result.data.map((i) => config.toPublic!(i)) : result.data;
      return listResponse({ data, meta: result.meta });
    }
    if (req.method === "POST") {
      if (config.readOnly) return fail(405, "This resource is read-only in the mock API.", "METHOD_NOT_ALLOWED");
      const body = asRecord(req.body);
      const error = config.validate?.(body, null, ctx);
      if (error) return badRequest(error);
      const item = { ...(body as AnyRecord) } as AnyRecord;
      config.beforeSave?.(item, body, ctx, true);
      config.collection(db).unshift(item);
      config.afterSave?.(item, body, ctx, true);
      return created(config.toPublic ? config.toPublic(item) : item);
    }
    return fail(405, "Method not allowed.", "METHOD_NOT_ALLOWED");
  }

  if (rest.length === 1) {
    const collection = config.collection(db);
    const index = collection.findIndex((item) => String(item[idField]) === idValue);
    const item = index >= 0 ? collection[index] : null;
    if (!item) return notFound();

    if (req.method === "GET") return ok(config.toPublic ? config.toPublic(item) : item);
    if (config.readOnly) return fail(405, "This resource is read-only in the mock API.", "METHOD_NOT_ALLOWED");
    if (req.method === "PATCH" || req.method === "PUT") {
      const body = asRecord(req.body);
      const error = config.validate?.(body, item, ctx);
      if (error) return badRequest(error);
      config.beforeSave?.(item, body, ctx, false);
      config.afterSave?.(item, body, ctx, false);
      return ok(config.toPublic ? config.toPublic(item) : item, "Updated successfully");
    }
    if (req.method === "DELETE") {
      collection.splice(index, 1);
      config.afterDelete?.(item, ctx);
      return message("Deleted successfully");
    }
    return fail(405, "Method not allowed.", "METHOD_NOT_ALLOWED");
  }

  return notFound();
}

/* ------------------------------------------------------------------ */
/* Special endpoints                                                   */
/* ------------------------------------------------------------------ */

/** Every permission in the catalogue, derived from PERMISSION_MODULES as `module:action`. */
function permissionCatalogue(): PermissionRecord[] {
  return PERMISSION_MODULES.flatMap((m, index) =>
    m.actions.map((action, i) => ({
      id: `perm_${index}_${i}`,
      name: `${m.id}:${action}`,
      module: m.id,
      action,
      description: `${m.label} · ${action.replace(/_/g, " ")}`,
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    })),
  );
}

const SPECIALS: { pattern: RegExp; handler: Handler }[] = [
  /* Auth ------------------------------------------------------------- */
  {
    pattern: /^POST \/auth\/login$/,
    handler: ({ req, db }) => {
      const body = asRecord(req.body);
      const email = str(body.email)?.toLowerCase();
      const password = str(body.password);
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user || user.password !== password) return fail(401, "Invalid email or password.", "INVALID_CREDENTIALS");
      if (user.status !== "active") return fail(403, "This account has been deactivated.", "ACCOUNT_DISABLED");
      const token = `mock-${user.id}-${Math.random().toString(36).slice(2, 10)}`;
      db.sessions.set(token, user.id);
      user.lastLoginAt = nowIso();
      logActivity(db, user, "login", "auth", user.id, `${user.name} signed in`);
      const role = db.roles.find((r) => r.id === user.roleId);
      return ok({
        token,
        expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
        user: { ...toPublicUser(user), permissions: role?.permissions ?? [] },
      });
    },
  },
  {
    pattern: /^GET \/auth\/me$/,
    handler: ({ user }) => {
      if (!user) return fail(401, "Not authenticated.", "UNAUTHORIZED");
      const role = defaultDb.roles.find((r) => r.id === user.roleId);
      return ok({ ...toPublicUser(user), permissions: role?.permissions ?? [] });
    },
  },
  {
    pattern: /^POST \/auth\/logout$/,
    handler: ({ req, db, user }) => {
      if (req.token) db.sessions.delete(req.token);
      if (user) logActivity(db, null, "logout", "auth", user.id, `${user.name} signed out`);
      return message("Signed out");
    },
  },
  {
    pattern: /^PUT \/auth\/profile$/,
    handler: ({ req, user }) => {
      if (!user) return fail(401, "Not authenticated.", "UNAUTHORIZED");
      const body = asRecord(req.body);
      if (body.name !== undefined) user.name = String(body.name);
      if (body.email !== undefined) user.email = String(body.email);
      if (body.phone !== undefined) user.phone = str(body.phone);
      user.updatedAt = nowIso();
      return ok(toPublicUser(user), "Profile updated");
    },
  },
  {
    pattern: /^PUT \/auth\/password$/,
    handler: ({ req, user }) => {
      if (!user) return fail(401, "Not authenticated.", "UNAUTHORIZED");
      const body = asRecord(req.body);
      if (user.password !== str(body.currentPassword)) return badRequest("Current password is incorrect.", { currentPassword: ["Current password is incorrect."] });
      const next = str(body.newPassword);
      if (!next || next.length < 8) return badRequest("New password must be at least 8 characters.", { newPassword: ["Password must be at least 8 characters."] });
      user.password = next;
      return message("Password changed");
    },
  },

  /* Dashboard -------------------------------------------------------- */
  {
    pattern: /^GET \/dashboard\/summary$/,
    handler: ({ db }) => {
      const today = dateOnly(nowIso());
      const insToday = db.stockIns.filter((s) => dateOnly(s.receivedAt) === today);
      const outsToday = db.stockOuts.filter((s) => dateOnly(s.issuedAt) === today);
      const in30 = db.stockIns.filter((s) => inRange(s.receivedAt, dateOnly(subDays(new Date(), 29).toISOString()), null));
      const out30 = db.stockOuts.filter((s) => inRange(s.issuedAt, dateOnly(subDays(new Date(), 29).toISOString()), null));
      return ok({
        totalProducts: db.products.length,
        totalCustomers: db.customers.length,
        lowStockCount: db.products.filter((p) => stockStatus(p.quantity, p.minStockLevel) === "low_stock").length,
        outOfStockCount: db.products.filter((p) => p.quantity <= 0).length,
        pendingDeliveries: db.deliveries.filter((d) => d.status === "pending").length,
        inTransitDeliveries: db.deliveries.filter((d) => d.status === "in_transit" || d.status === "assigned").length,
        pendingVerifications: db.verifications.filter((v) => v.status === "pending").length,
        pendingReservations: db.reservations.filter((r) => r.status === "pending" || r.status === "approved").length,
        pendingAdjustments: db.adjustments.filter((a) => a.status === "pending").length,
        stockInToday: insToday.reduce((acc, s) => acc + s.quantity, 0),
        stockOutToday: outsToday.reduce((acc, s) => acc + s.quantity, 0),
        stockInValueToday: round2(insToday.reduce((acc, s) => acc + (s.totalCost ?? 0), 0)),
        stockOutValueToday: round2(outsToday.reduce((acc, s) => acc + (s.totalAmount ?? 0), 0)),
        inventoryValue: round2(db.products.reduce((acc, p) => acc + p.quantity * p.costPrice, 0)),
        inventoryUnits: db.products.reduce((acc, p) => acc + p.quantity, 0),
        trends: {
          products: round2(((db.products.length % 9) - 3) * 1.3),
          customers: round2(((db.customers.length % 7) - 2) * 1.7),
          stockIn: in30.length ? round2(((in30.length % 5) - 1) * 2.1) : 0,
          stockOut: out30.length ? round2(((out30.length % 5) - 2) * 2.4) : 0,
          deliveries: round2(((db.deliveries.length % 6) - 2) * 1.9),
        },
      });
    },
  },
  {
    pattern: /^GET \/dashboard\/inventory-summary$/,
    handler: ({ req, db }) => ({ ...ok(buildInventorySummary(db, num(req.searchParams.get("days"), 14))), status: 200 }),
  },
  {
    pattern: /^GET \/dashboard\/low-stock$/,
    handler: ({ req, db }) => {
      const limit = num(req.searchParams.get("limit"), 5);
      const items = db.products
        .filter((p) => stockStatus(p.quantity, p.minStockLevel) === "low_stock")
        .sort((a, b) => a.quantity / Math.max(1, a.minStockLevel) - b.quantity / Math.max(1, b.minStockLevel))
        .slice(0, limit)
        .map((p) => ({ productId: p.id, name: p.name, sku: p.sku, quantity: p.quantity, minStockLevel: p.minStockLevel, unit: p.unit, category: p.category?.name ?? null }));
      return ok(items);
    },
  },
  {
    pattern: /^GET \/dashboard\/out-of-stock$/,
    handler: ({ req, db }) => {
      const limit = num(req.searchParams.get("limit"), 5);
      const items = db.products
        .filter((p) => p.quantity <= 0)
        .slice(0, limit)
        .map((p) => ({
          productId: p.id,
          name: p.name,
          sku: p.sku,
          quantity: p.quantity,
          minStockLevel: p.minStockLevel,
          unit: p.unit,
          category: p.category?.name ?? null,
          lastStockOutAt: db.movements.find((m) => m.productId === p.id)?.createdAt ?? null,
        }));
      return ok(items);
    },
  },
  {
    pattern: /^GET \/dashboard\/recent-activities$/,
    handler: ({ req, db }) => ok(db.activityLogs.slice(0, num(req.searchParams.get("limit"), 8))),
  },

  /* Inventory -------------------------------------------------------- */
  {
    pattern: /^GET \/inventory\/summary$/,
    handler: ({ db }) =>
      ok({
        totalProducts: db.products.length,
        inStock: db.products.filter((p) => stockStatus(p.quantity, p.minStockLevel) === "in_stock").length,
        lowStock: db.products.filter((p) => stockStatus(p.quantity, p.minStockLevel) === "low_stock").length,
        outOfStock: db.products.filter((p) => p.quantity <= 0).length,
        totalUnits: db.products.reduce((acc, p) => acc + p.quantity, 0),
        stockValue: round2(db.products.reduce((acc, p) => acc + p.quantity * p.costPrice, 0)),
      }),
  },
  {
    pattern: /^GET \/inventory\/(low-stock|out-of-stock)$/,
    handler: ({ req, db, segments }) => {
      const wanted = segments[1] === "low-stock" ? "low_stock" : "out_of_stock";
      const items = db.products.filter((p) => stockStatus(p.quantity, p.minStockLevel) === wanted).map((p) => toInventoryItem(p, db.movements));
      const result = paginate(items, req.searchParams, { searchFields: ["name", "sku", "category"], defaultSort: { key: "name", order: "asc" } });
      return listResponse(result);
    },
  },
  {
    pattern: /^GET \/inventory\/history$/,
    handler: ({ req, db }) => {
      const result = paginate(db.movements, req.searchParams, {
        searchFields: ["productName", "sku", "reference", "note", "userName"],
        defaultSort: { key: "createdAt", order: "desc" },
      });
      return listResponse(result);
    },
  },
  {
    pattern: /^GET \/inventory\/([^/]+)$/,
    handler: ({ db, segments }) => {
      const product = db.products.find((p) => p.id === segments[1]);
      if (!product) return notFound("Product");
      const item = toInventoryItem(product, db.movements);
      const since = dateOnly(subDays(new Date(), 29).toISOString());
      const productMovements = db.movements.filter((m) => m.productId === product.id);
      return ok({
        item,
        stats: {
          stockValue: item.stockValue,
          totalIn30d: productMovements.filter((m) => m.quantity > 0 && dateOnly(m.createdAt) >= since).reduce((acc, m) => acc + m.quantity, 0),
          totalOut30d: productMovements.filter((m) => m.quantity < 0 && dateOnly(m.createdAt) >= since).reduce((acc, m) => acc + Math.abs(m.quantity), 0),
          adjustments30d: productMovements.filter((m) => m.type === "adjustment" && dateOnly(m.createdAt) >= since).length,
        },
        recentMovements: productMovements.slice(0, 10),
      });
    },
  },

  /* Products / customers history ------------------------------------- */
  {
    pattern: /^GET \/products\/([^/]+)\/history$/,
    handler: ({ req, db, segments }) => {
      const productId = segments[1];
      const product = db.products.find((p) => p.id === productId);
      if (!product) return notFound("Product");
      const entries = db.movements
        .filter((m) => m.productId === productId)
        .map((m) => ({ id: m.id, productId, type: m.type, quantity: m.quantity, balanceAfter: m.balanceAfter, reference: m.reference, note: m.note, userName: m.userName, createdAt: m.createdAt }));
      const result = paginate(entries, req.searchParams, { searchFields: ["reference", "note"], defaultSort: { key: "createdAt", order: "desc" } });
      return listResponse(result);
    },
  },
  {
    pattern: /^GET \/products\/([^/]+)\/stock-summary$/,
    handler: ({ db, segments }) => {
      const product = db.products.find((p) => p.id === segments[1]);
      if (!product) return notFound("Product");
      const productMovements = db.movements.filter((m) => m.productId === product.id);
      return ok({
        productId: product.id,
        quantity: product.quantity,
        minStockLevel: product.minStockLevel,
        reorderQuantity: product.reorderQuantity,
        status: stockStatus(product.quantity, product.minStockLevel),
        unit: product.unit,
        costPrice: product.costPrice,
        stockValue: round2(product.quantity * product.costPrice),
        totalIn: productMovements.filter((m) => m.quantity > 0).reduce((acc, m) => acc + m.quantity, 0),
        totalOut: productMovements.filter((m) => m.quantity < 0).reduce((acc, m) => acc + Math.abs(m.quantity), 0),
        lastMovementAt: productMovements[0]?.createdAt ?? null,
      });
    },
  },
  {
    pattern: /^GET \/customers\/([^/]+)\/history$/,
    handler: ({ req, db, segments }) => {
      const customerId = segments[1];
      const customer = db.customers.find((c) => c.id === customerId);
      if (!customer) return notFound("Customer");
      const entries = [
        ...db.stockOuts.filter((s) => s.customerId === customerId).map((s) => ({
          id: s.id, type: "stock_out", reference: s.reference, description: `${s.type.replace("_", " ")} — ${s.product?.name} × ${s.quantity} ${s.unit}`,
          quantity: s.quantity, amount: s.totalAmount ?? 0, status: s.status, createdAt: s.issuedAt,
        })),
        ...db.deliveries.filter((d) => d.customerId === customerId).map((d) => ({
          id: d.id, type: "delivery", reference: d.reference, description: `Delivery — ${d.items.map((i) => i.productName).join(", ")}`,
          quantity: d.totalItems, amount: 0, status: d.status, createdAt: d.scheduledAt,
        })),
        ...db.reservations.filter((r) => r.customerId === customerId).map((r) => ({
          id: r.id, type: "reservation", reference: r.reference, description: `Reservation — ${r.product?.name} × ${r.quantity} ${r.unit}`,
          quantity: r.quantity, amount: 0, status: r.status, createdAt: r.reservedAt,
        })),
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const result = paginate(entries, req.searchParams, { searchFields: ["reference", "description"], defaultSort: { key: "createdAt", order: "desc" } });
      return listResponse(result);
    },
  },

  /* Users / roles / permissions -------------------------------------- */
  {
    pattern: /^PATCH \/users\/([^/]+)\/status$/,
    handler: ({ req, db, user, segments }) => {
      const target = db.users.find((u) => u.id === segments[1]);
      if (!target) return notFound("User");
      const status = str(asRecord(req.body).status) as MockUser["status"];
      if (!status) return badRequest("Status is required.");
      target.status = status;
      target.updatedAt = nowIso();
      logActivity(db, user, "status_change", "user", target.id, `${user?.name ?? "System"} set ${target.name} to ${status}`);
      return ok(toPublicUser(target), "Status updated");
    },
  },
  {
    pattern: /^GET \/roles\/([^/]+)\/permissions$/,
    handler: ({ db, segments }) => {
      const role = db.roles.find((r) => r.id === segments[1]);
      if (!role) return notFound("Role");
      return ok({ roleId: role.id, roleName: role.name, permissions: role.permissions });
    },
  },
  {
    pattern: /^PUT \/roles\/([^/]+)\/permissions$/,
    handler: ({ req, db, user, segments }) => {
      const role = db.roles.find((r) => r.id === segments[1]);
      if (!role) return notFound("Role");
      const body = asRecord(req.body);
      if (!Array.isArray(body.permissions)) return badRequest("permissions must be an array.");
      role.permissions = body.permissions.map(String);
      role.updatedAt = nowIso();
      logActivity(db, user, "update", "role", role.id, `Updated permissions for role ${role.name} (${role.permissions.length} permissions)`);
      return ok(role, "Permissions updated");
    },
  },
  {
    // Flat permission catalogue (paginated envelope; the catalogue is small so callers use a large limit).
    pattern: /^GET \/permissions$/,
    handler: ({ req }) =>
      listResponse(
        paginate(permissionCatalogue(), req.searchParams, {
          searchFields: ["name", "module", "action", "description"],
          dateField: "createdAt",
          defaultSort: { key: "name", order: "asc" },
        }),
      ),
  },
  {
    pattern: /^GET \/permissions\/groups$/,
    handler: () => {
      const catalogue = permissionCatalogue();
      const groups: PermissionGroup[] = PERMISSION_MODULES.map((m, index) => ({
        module: m.id,
        label: m.label,
        description: m.description ?? null,
        permissions: catalogue
          .filter((permission) => permission.module === m.id)
          .map((permission, i) => ({ ...permission, id: `perm_${index}_${i}` })),
      }));
      const items: PermissionRecord[] = groups.flatMap((g) => g.permissions);
      return ok({ items, groups, total: items.length });
    },
  },

  /* Deliveries ------------------------------------------------------- */
  {
    pattern: /^PATCH \/deliveries\/([^/]+)\/status$/,
    handler: ({ req, db, user, segments }) => {
      const delivery = db.deliveries.find((d) => d.id === segments[1]);
      if (!delivery) return notFound("Delivery");
      const body = asRecord(req.body);
      const status = str(body.status) as Delivery["status"] | null;
      if (!status) return badRequest("status is required.");
      const allowed = DELIVERY_STATUS_FLOW[delivery.status] ?? [];
      if (!allowed.includes(status)) return badRequest(`Cannot move a ${delivery.status.replace("_", " ")} delivery to ${status.replace("_", " ")}.`);
      delivery.status = status;
      if (status === "delivered") delivery.deliveredAt = nowIso();
      if (status === "failed") delivery.failedReason = str(body.note) ?? "Delivery failed";
      if (body.note !== undefined && status !== "failed") delivery.note = str(body.note);
      delivery.updatedAt = nowIso();
      if (delivery.deliveryStaffId) {
        const staff = db.deliveryStaff.find((s) => s.id === delivery.deliveryStaffId);
        if (staff) {
          staff.activeDeliveries = db.deliveries.filter((d) => d.deliveryStaffId === staff.id && ["pending", "assigned", "in_transit"].includes(d.status)).length;
          staff.totalDelivered = db.deliveries.filter((d) => d.deliveryStaffId === staff.id && d.status === "delivered").length;
        }
      }
      logActivity(db, user, "status_change", "delivery", delivery.id, `Delivery ${delivery.reference} moved to ${status.replace("_", " ")}`);
      return ok(delivery, "Delivery updated");
    },
  },

  /* Verification actions --------------------------------------------- */
  {
    pattern: /^POST \/verification$/,
    handler: ({ req, db, user }) => {
      const body = asRecord(req.body);
      const rawItems = Array.isArray(body.items) ? body.items.map(asRecord) : [];
      if (rawItems.length === 0) return badRequest("Add at least one item to verify.");
      const items = rawItems.map((raw) => {
        const productName = str(raw.productName);
        const sku = str(raw.sku) ?? undefined;
        const product =
          db.products.find((p) => p.id === str(raw.productId)) ??
          db.products.find((p) => Boolean(p.sku) && p.sku!.toLowerCase() === sku?.toLowerCase()) ??
          db.products.find((p) => p.name.toLowerCase() === productName?.toLowerCase());
        return {
          id: nextId("it"),
          productName: product?.name ?? productName ?? "Unknown product",
          sku: product?.sku ?? sku ?? null,
          expectedQuantity: num(raw.expectedQuantity, 1),
          receivedQuantity: null,
          note: str(raw.note),
        };
      });
      const record: Verification = {
        id: nextId("vrf"),
        reference: ref(db, "VRF"),
        type: (str(body.type) as Verification["type"]) ?? "stock_in",
        relatedRecordId: str(body.relatedRecordId),
        relatedReference: str(body.relatedReference),
        items,
        totalExpected: items.reduce((acc, i) => acc + i.expectedQuantity, 0),
        totalVerified: null,
        status: "pending",
        note: str(body.note),
        reviewerNote: null,
        requestedBy: user ? { id: user.id, name: user.name } : null,
        verifiedBy: null,
        verifiedAt: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.verifications.unshift(record);
      logActivity(db, user, "create", "verification", record.reference, `Verification ${record.reference} requested for ${record.type.replace("_", " ")} (${items.length} item(s))`);
      return created(record);
    },
  },
  {
    pattern: /^POST \/verification\/([^/]+)\/(approve|reject)$/,
    handler: ({ req, db, user, segments }) => {
      const record = db.verifications.find((v) => v.id === segments[1]);
      if (!record) return notFound("Verification");
      if (record.status !== "pending") return badRequest(`This verification is already ${record.status}.`);
      const decision = segments[2] as "approve" | "reject";
      const body = asRecord(req.body);
      if (Array.isArray(body.items)) {
        for (const raw of body.items) {
          const item = asRecord(raw);
          const target = record.items.find((i) => i.id === item.id);
          if (target) {
            target.receivedQuantity = num(item.receivedQuantity, target.receivedQuantity ?? 0);
            target.note = str(item.note) ?? target.note;
          }
        }
      }
      record.totalVerified = record.items.reduce((acc, i) => acc + (i.receivedQuantity ?? 0), 0);
      record.status = decision === "approve" ? "approved" : "rejected";
      record.reviewerNote = str(body.note);
      record.verifiedBy = user ? { id: user.id, name: user.name } : null;
      record.verifiedAt = nowIso();
      record.updatedAt = nowIso();
      logActivity(db, user, decision, "verification", record.reference, `Verification ${record.reference} ${decision}d`);
      notify(db, "verification", `Verification ${record.reference} ${record.status}`, `${user?.name ?? "A reviewer"} ${record.status} verification ${record.reference}.`, `/verification/${record.id}`);
      return ok(record, `Verification ${record.status}`);
    },
  },

  /* Reservation create ------------------------------------------------ */
  {
    pattern: /^POST \/reservations$/,
    handler: ({ req, db, user }) => {
      const body = asRecord(req.body);
      const product = db.products.find((p) => p.id === str(body.productId));
      if (!product) return badRequest("Select a valid product.", { productId: ["Select a product."] });
      const customer = db.customers.find((c) => c.id === str(body.customerId));
      if (!customer) return badRequest("Select a valid customer.", { customerId: ["Select a customer."] });
      const quantity = num(body.quantity);
      if (quantity <= 0) return badRequest("Quantity must be greater than zero.");
      const expiresAt = str(body.expiresAt);
      if (!expiresAt || Number.isNaN(Date.parse(expiresAt))) return badRequest("Choose a valid expiry date.", { expiresAt: ["Choose an expiry date."] });
      if (product.quantity < quantity) return badRequest(`Insufficient stock to reserve: only ${product.quantity} ${product.unit} of ${product.name} available.`);
      const record: Reservation = {
        id: nextId("rsv"),
        reference: ref(db, "RSV"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        customerId: customer.id,
        customer: { id: customer.id, name: customer.name },
        quantity,
        reservedAt: nowIso(),
        expiresAt,
        status: "pending",
        note: str(body.note),
        approvedBy: null,
        approvedAt: null,
        fulfilledAt: null,
        cancellationReason: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.reservations.unshift(record);
      logActivity(db, user, "create", "reservation", record.reference, `Reserved ${quantity} ${product.unit} of ${product.name} for ${customer.name} (${record.reference})`);
      return created(record);
    },
  },
  /* Reservation actions ---------------------------------------------- */
  {
    pattern: /^POST \/reservations\/([^/]+)\/(approve|reject|fulfill|cancel)$/,
    handler: ({ req, db, user, segments }) => {
      const record = db.reservations.find((r) => r.id === segments[1]);
      if (!record) return notFound("Reservation");
      const action = segments[2] as "approve" | "reject" | "fulfill" | "cancel";
      const body = asRecord(req.body);
      const note = str(body.note);

      if (action === "approve" && record.status !== "pending") return badRequest("Only pending reservations can be approved.");
      if (action === "reject" && record.status !== "pending") return badRequest("Only pending reservations can be rejected.");
      if (action === "fulfill" && record.status !== "approved") return badRequest("Only approved reservations can be fulfilled.");
      if (action === "cancel" && !["pending", "approved"].includes(record.status)) return badRequest("This reservation can no longer be cancelled.");

      if (action === "fulfill") {
        const product = db.products.find((p) => p.id === record.productId);
        if (!product) return notFound("Product");
        if (product.quantity < record.quantity) return badRequest(`Insufficient stock to fulfil: only ${product.quantity} ${product.unit} of ${product.name} available.`);
        product.quantity -= record.quantity;
        product.updatedAt = nowIso();
        pushMovement(db, product, "reservation", -record.quantity, record.reference, user, "Reservation fulfilled");
        record.fulfilledAt = nowIso();
        record.status = "fulfilled";
      } else if (action === "approve") {
        record.status = "approved";
        record.approvedBy = user ? { id: user.id, name: user.name } : null;
        record.approvedAt = nowIso();
      } else if (action === "reject") {
        record.status = "rejected";
        record.cancellationReason = note ?? "Rejected";
      } else {
        record.status = "cancelled";
        record.cancellationReason = note ?? "Cancelled";
      }
      if (note) record.note = note;
      record.updatedAt = nowIso();
      logActivity(db, user, action, "reservation", record.reference, `Reservation ${record.reference} ${action}d`);
      return ok(record, `Reservation ${action}d`);
    },
  },

  /* Adjustment create ------------------------------------------------- */
  {
    pattern: /^POST \/adjustments$/,
    handler: ({ req, db, user }) => {
      const body = asRecord(req.body);
      const product = db.products.find((p) => p.id === str(body.productId));
      if (!product) return badRequest("Select a valid product.", { productId: ["Select a product."] });
      const type = (str(body.type) as Adjustment["type"]) ?? "increase";
      const quantity = num(body.quantity);
      if (quantity <= 0) return badRequest("Quantity must be greater than zero.");
      if (type === "decrease" && product.quantity < quantity) return badRequest(`Cannot decrease by ${quantity}: only ${product.quantity} ${product.unit} on hand.`);
      const record: Adjustment = {
        id: nextId("adj"),
        reference: ref(db, "ADJ"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        type,
        quantity,
        reason: (str(body.reason) as Adjustment["reason"]) ?? "other",
        previousQuantity: product.quantity,
        newQuantity: type === "increase" ? product.quantity + quantity : type === "decrease" ? product.quantity - quantity : quantity,
        note: str(body.note),
        status: "pending",
        requestedBy: user ? { id: user.id, name: user.name } : null,
        reviewedBy: null,
        reviewedAt: null,
        reviewNote: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.adjustments.unshift(record);
      logActivity(db, user, "create", "adjustment", record.reference, `Requested ${type} of ${quantity} ${product.unit} for ${product.name} (${record.reference}) — ${record.reason.replace("_", " ")}`);
      return created(record);
    },
  },
  /* Adjustment actions ----------------------------------------------- */
  {
    pattern: /^POST \/adjustments\/([^/]+)\/(approve|reject)$/,
    handler: ({ req, db, user, segments }) => {
      const record = db.adjustments.find((a) => a.id === segments[1]);
      if (!record) return notFound("Adjustment");
      if (record.status !== "pending") return badRequest(`This adjustment is already ${record.status}.`);
      const decision = segments[2] as "approve" | "reject";
      const body = asRecord(req.body);
      if (decision === "approve") {
        const product = db.products.find((p) => p.id === record.productId);
        if (!product) return notFound("Product");
        const target = record.type === "recount" ? record.quantity : record.type === "increase" ? product.quantity + record.quantity : Math.max(0, product.quantity - record.quantity);
        record.previousQuantity = product.quantity;
        record.newQuantity = target;
        product.quantity = target;
        product.updatedAt = nowIso();
        pushMovement(db, product, "adjustment", target - record.previousQuantity, record.reference, user, record.note);
      }
      record.status = decision === "approve" ? "approved" : "rejected";
      record.reviewedBy = user ? { id: user.id, name: user.name } : null;
      record.reviewedAt = nowIso();
      record.reviewNote = str(body.note) ?? record.reviewNote ?? null;
      record.updatedAt = nowIso();
      logActivity(db, user, decision, "adjustment", record.reference, `Adjustment ${record.reference} ${decision}d`);
      return ok(record, `Adjustment ${decision}d`);
    },
  },

  /* Damaged product create -------------------------------------------- */
  {
    pattern: /^POST \/damaged-products$/,
    handler: ({ req, db, user }) => {
      const body = asRecord(req.body);
      const product = db.products.find((p) => p.id === str(body.productId));
      if (!product) return badRequest("Select a valid product.", { productId: ["Select a product."] });
      const quantity = num(body.quantity);
      if (quantity <= 0) return badRequest("Quantity must be greater than zero.");
      if (quantity > product.quantity) return badRequest(`Only ${product.quantity} ${product.unit} of ${product.name} are on hand.`);
      const record: DamagedProduct = {
        id: nextId("dmg"),
        reference: ref(db, "DMG"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        quantity,
        cause: (str(body.cause) as DamagedProduct["cause"]) ?? "broken",
        location: str(body.location) ?? product.location ?? "Main Warehouse",
        estimatedLoss: round2(quantity * product.costPrice),
        reportedBy: user ? { id: user.id, name: user.name } : null,
        note: str(body.note),
        status: "pending",
        reviewedBy: null,
        reviewedAt: null,
        reviewNote: null,
        disposalMethod: null,
        disposedAt: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.damagedProducts.unshift(record);
      logActivity(db, user, "create", "damaged_product", record.reference, `Reported ${quantity} ${product.unit} of ${product.name} damaged — ${record.cause.replace("_", " ")} (${record.reference})`);
      return created(record);
    },
  },
  /* Damaged product actions ------------------------------------------ */
  {
    pattern: /^POST \/damaged-products\/([^/]+)\/(approve|reject|dispose)$/,
    handler: ({ req, db, user, segments }) => {
      const record = db.damagedProducts.find((x) => x.id === segments[1]);
      if (!record) return notFound("Damaged product record");
      const action = segments[2] as "approve" | "reject" | "dispose";
      const body = asRecord(req.body);
      if (action === "approve" || action === "reject") {
        if (record.status !== "pending") return badRequest(`This record is already ${record.status}.`);
        if (action === "approve") {
          const product = db.products.find((p) => p.id === record.productId);
          if (product) {
            product.quantity = Math.max(0, product.quantity - record.quantity);
            product.updatedAt = nowIso();
            pushMovement(db, product, "damage", -record.quantity, record.reference, user, `Damaged: ${record.cause.replace(/_/g, " ")}`);
          }
          record.status = "approved";
        } else {
          record.status = "rejected";
        }
        record.reviewedBy = user ? { id: user.id, name: user.name } : null;
        record.reviewedAt = nowIso();
        record.reviewNote = str(body.note) ?? null;
      } else {
        if (record.status !== "approved") return badRequest("Only approved records can be disposed.");
        const method = str(body.disposalMethod) as DamagedProduct["disposalMethod"];
        if (!method) return badRequest("disposalMethod is required.", { disposalMethod: ["Select a disposal method."] });
        record.status = "disposed";
        record.disposalMethod = method;
        record.disposedAt = nowIso();
      }
      record.updatedAt = nowIso();
      logActivity(db, user, action, "damaged_product", record.reference, `Damaged product ${record.reference} ${action}d`);
      return ok(record, `Record ${action}d`);
    },
  },

  /* Notifications ---------------------------------------------------- */
  {
    pattern: /^GET \/notifications\/unread-count$/,
    handler: ({ db }) => ok({ count: db.notifications.filter((n) => !n.read).length }),
  },
  {
    pattern: /^POST \/notifications\/read-all$/,
    handler: ({ db }) => {
      for (const n of db.notifications) n.read = true;
      return message("All notifications marked as read");
    },
  },
  {
    pattern: /^PATCH \/notifications\/([^/]+)\/read$/,
    handler: ({ db, segments }) => {
      const n = db.notifications.find((x) => x.id === segments[1]);
      if (!n) return notFound("Notification");
      n.read = true;
      return ok(n, "Marked as read");
    },
  },

  /* Reports ---------------------------------------------------------- */
  {
    pattern: /^GET \/reports\/([a-z-]+)$/,
    handler: ({ req, db, segments }) => {
      const type = segments[1] as ReportType;
      if (!REPORT_TYPES.includes(type)) return notFound("Report");
      const from = req.searchParams.get("from");
      const to = req.searchParams.get("to");
      const status = req.searchParams.get("status");
      return ok(buildReport(db, type, from, to, status));
    },
  },

  /* Settings --------------------------------------------------------- */
  {
    pattern: /^GET \/settings\/store$/,
    handler: ({ db }) => ok(db.storeSettings),
  },
  {
    pattern: /^PUT \/settings\/store$/,
    handler: ({ req, db, user }) => {
      Object.assign(db.storeSettings, asRecord(req.body));
      logActivity(db, user, "update", "settings", "store", "Updated store settings");
      return ok(db.storeSettings, "Settings saved");
    },
  },
  {
    pattern: /^GET \/settings\/profile$/,
    handler: ({ user }) => {
      if (!user) return fail(401, "Not authenticated.", "UNAUTHORIZED");
      return ok(toProfile(user));
    },
  },
  {
    pattern: /^PUT \/settings\/profile$/,
    handler: ({ req, db, user }) => {
      if (!user) return fail(401, "Not authenticated.", "UNAUTHORIZED");
      const body = asRecord(req.body);
      if (body.name !== undefined) user.name = String(body.name);
      if (body.email !== undefined) user.email = String(body.email);
      if (body.phone !== undefined) user.phone = str(body.phone);
      user.updatedAt = nowIso();
      logActivity(db, user, "update", "user", user.id, `${user.name} updated their profile`);
      return ok(toProfile(user), "Profile updated");
    },
  },
  {
    pattern: /^GET \/settings\/notifications$/,
    handler: ({ db }) => ok(db.notificationSettings),
  },
  {
    pattern: /^PUT \/settings\/notifications$/,
    handler: ({ req, db }) => {
      Object.assign(db.notificationSettings, asRecord(req.body));
      return ok(db.notificationSettings, "Notification preferences saved");
    },
  },
];

function toProfile(user: MockUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    avatarUrl: user.avatarUrl ?? null,
    role: user.role.name,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
  };
}

function buildInventorySummary(d: MockDb, days: number) {
  const n = Math.min(90, Math.max(1, Math.trunc(days)));
  const points = Array.from({ length: n }, (_, i) => {
    const day = subDays(new Date(), n - 1 - i);
    const key = dateOnly(day.toISOString());
    const stockIn = d.stockIns.filter((s) => dateOnly(s.receivedAt) === key).reduce((acc, s) => acc + s.quantity, 0);
    const stockOut = d.stockOuts.filter((s) => dateOnly(s.issuedAt) === key).reduce((acc, s) => acc + s.quantity, 0);
    return { date: day.toISOString(), label: format(day, "MMM d"), stockIn, stockOut };
  });
  return {
    from: points[0]!.date,
    to: points[points.length - 1]!.date,
    points,
    totalIn: points.reduce((acc, p) => acc + p.stockIn, 0),
    totalOut: points.reduce((acc, p) => acc + p.stockOut, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

function buildReport(d: MockDb, type: ReportType, from: string | null, to: string | null, status: string | null): ReportResult {
  const titles: Record<ReportType, string> = {
    inventory: "Inventory Report",
    stock_in: "Stock In Report",
    stock_out: "Stock Out Report",
    deliveries: "Deliveries Report",
    verification: "Verification Report",
    adjustments: "Adjustments Report",
    damaged_products: "Damaged Products Report",
  };
  let columns: ReportColumn[] = [];
  let rows: ReportRecord[] = [];
  const summary: SummaryItem[] = [];

  const byStatus = <T extends { status: string }>(items: T[]) => (status && status !== "all" ? items.filter((i) => i.status === status) : items);

  switch (type) {
    case "inventory": {
      columns = [
        { key: "sku", label: "SKU" },
        { key: "product", label: "Product" },
        { key: "category", label: "Category" },
        { key: "quantity", label: "On Hand", align: "right", format: "number" },
        { key: "unit", label: "Unit" },
        { key: "minStockLevel", label: "Min Level", align: "right", format: "number" },
        { key: "status", label: "Status", format: "status" },
        { key: "costPrice", label: "Unit Cost", align: "right", format: "currency" },
        { key: "stockValue", label: "Stock Value", align: "right", format: "currency" },
      ];
      const items = d.products.map((p) => toInventoryItem(p, d.movements)).filter((i) => byStatus([i]).length > 0);
      rows = items.map((i) => ({
        sku: i.sku, product: i.name, category: i.category ?? "—", quantity: i.quantity, unit: i.unit, minStockLevel: i.minStockLevel,
        status: INVENTORY_STATUS_LABELS[i.status], costPrice: i.costPrice, stockValue: i.stockValue,
      }));
      summary.push(
        { label: "Products", value: String(items.length) },
        { label: "Units on hand", value: String(items.reduce((a, i) => a + i.quantity, 0)) },
        { label: "Stock value", value: round2(items.reduce((a, i) => a + (i.stockValue ?? 0), 0)).toFixed(2) },
        { label: "Low stock", value: String(items.filter((i) => i.status === "low_stock").length) },
        { label: "Out of stock", value: String(items.filter((i) => i.status === "out_of_stock").length) },
      );
      break;
    }
    case "stock_in": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Received", format: "datetime" },
        { key: "type", label: "Type" },
        { key: "product", label: "Product" },
        { key: "quantity", label: "Qty", align: "right", format: "number" },
        { key: "unit", label: "Unit" },
        { key: "party", label: "Supplier / Customer" },
        { key: "unitCost", label: "Unit Cost", align: "right", format: "currency" },
        { key: "totalCost", label: "Total Cost", align: "right", format: "currency" },
        { key: "status", label: "Status", format: "status" },
      ];
      const items = byStatus(d.stockIns.filter((s) => inRange(s.receivedAt, from, to)));
      rows = items.map((s) => ({
        reference: s.reference, date: s.receivedAt, type: STOCK_IN_TYPE_LABELS[s.type], product: s.product?.name ?? "—", quantity: s.quantity, unit: s.unit,
        party: s.type === "customer_return" ? (s.customer?.name ?? "—") : (s.supplierName ?? "—"), unitCost: s.unitCost, totalCost: s.totalCost ?? 0, status: MOVEMENT_STATUS_LABELS[s.status],
      }));
      summary.push(
        { label: "Records", value: String(items.length) },
        { label: "Units received", value: String(items.reduce((a, s) => a + s.quantity, 0)) },
        { label: "Total value", value: round2(items.reduce((a, s) => a + (s.totalCost ?? 0), 0)).toFixed(2) },
      );
      break;
    }
    case "stock_out": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Issued", format: "datetime" },
        { key: "type", label: "Type" },
        { key: "product", label: "Product" },
        { key: "quantity", label: "Qty", align: "right", format: "number" },
        { key: "unit", label: "Unit" },
        { key: "party", label: "Customer" },
        { key: "totalAmount", label: "Amount", align: "right", format: "currency" },
        { key: "status", label: "Status", format: "status" },
      ];
      const items = byStatus(d.stockOuts.filter((s) => inRange(s.issuedAt, from, to)));
      rows = items.map((s) => ({
        reference: s.reference, date: s.issuedAt, type: STOCK_OUT_TYPE_LABELS[s.type], product: s.product?.name ?? "—", quantity: s.quantity, unit: s.unit,
        party: s.customer?.name ?? s.customerName ?? "—", totalAmount: s.totalAmount ?? 0, status: MOVEMENT_STATUS_LABELS[s.status],
      }));
      summary.push(
        { label: "Records", value: String(items.length) },
        { label: "Units issued", value: String(items.reduce((a, s) => a + s.quantity, 0)) },
        { label: "Total sales value", value: round2(items.reduce((a, s) => a + (s.totalAmount ?? 0), 0)).toFixed(2) },
      );
      break;
    }
    case "deliveries": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Scheduled", format: "datetime" },
        { key: "customer", label: "Customer" },
        { key: "staff", label: "Delivery Staff" },
        { key: "items", label: "Items", align: "right", format: "number" },
        { key: "status", label: "Status", format: "status" },
        { key: "deliveredAt", label: "Delivered", format: "datetime" },
      ];
      const items = byStatus(d.deliveries.filter((x) => inRange(x.scheduledAt, from, to)));
      rows = items.map((x) => ({
        reference: x.reference, date: x.scheduledAt, customer: x.customer.name, staff: x.deliveryStaff?.name ?? "Unassigned", items: x.totalItems,
        status: DELIVERY_STATUS_LABELS[x.status], deliveredAt: x.deliveredAt ?? "—",
      }));
      const delivered = items.filter((x) => x.status === "delivered").length;
      summary.push(
        { label: "Deliveries", value: String(items.length) },
        { label: "Delivered", value: String(delivered) },
        { label: "Failed", value: String(items.filter((x) => x.status === "failed").length) },
        { label: "In progress", value: String(items.filter((x) => ["pending", "assigned", "in_transit"].includes(x.status)).length) },
        { label: "Success rate", value: `${items.length ? Math.round((delivered / items.length) * 100) : 0}%` },
      );
      break;
    }
    case "verification": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Created", format: "datetime" },
        { key: "type", label: "Type" },
        { key: "related", label: "Related Record" },
        { key: "expected", label: "Expected", align: "right", format: "number" },
        { key: "verified", label: "Verified", align: "right", format: "number" },
        { key: "status", label: "Status", format: "status" },
        { key: "reviewer", label: "Reviewer" },
      ];
      const items = byStatus(d.verifications.filter((v) => inRange(v.createdAt, from, to)));
      rows = items.map((v) => ({
        reference: v.reference, date: v.createdAt, type: VERIFICATION_TYPE_LABELS[v.type], related: v.relatedReference ?? "—", expected: v.totalExpected,
        verified: v.totalVerified ?? "—", status: v.status === "approved" ? "Approved" : v.status === "rejected" ? "Rejected" : "Pending", reviewer: v.verifiedBy?.name ?? "—",
      }));
      summary.push(
        { label: "Verifications", value: String(items.length) },
        { label: "Approved", value: String(items.filter((v) => v.status === "approved").length) },
        { label: "Rejected", value: String(items.filter((v) => v.status === "rejected").length) },
        { label: "Pending", value: String(items.filter((v) => v.status === "pending").length) },
      );
      break;
    }
    case "adjustments": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Requested", format: "datetime" },
        { key: "product", label: "Product" },
        { key: "type", label: "Type" },
        { key: "quantity", label: "Qty", align: "right", format: "number" },
        { key: "reason", label: "Reason" },
        { key: "previous", label: "Previous", align: "right", format: "number" },
        { key: "new", label: "New", align: "right", format: "number" },
        { key: "status", label: "Status", format: "status" },
      ];
      const items = byStatus(d.adjustments.filter((a) => inRange(a.createdAt, from, to)));
      rows = items.map((a) => ({
        reference: a.reference, date: a.createdAt, product: a.product?.name ?? "—", type: a.type, quantity: a.quantity, reason: a.reason.replace(/_/g, " "),
        previous: a.previousQuantity, new: a.newQuantity, status: ADJUSTMENT_STATUS_LABELS[a.status],
      }));
      summary.push(
        { label: "Adjustments", value: String(items.length) },
        { label: "Approved", value: String(items.filter((a) => a.status === "approved").length) },
        { label: "Pending", value: String(items.filter((a) => a.status === "pending").length) },
        { label: "Net change", value: String(items.filter((a) => a.status === "approved").reduce((acc, a) => acc + (a.newQuantity - a.previousQuantity), 0)) },
      );
      break;
    }
    case "damaged_products": {
      columns = [
        { key: "reference", label: "Reference" },
        { key: "date", label: "Reported", format: "datetime" },
        { key: "product", label: "Product" },
        { key: "quantity", label: "Qty", align: "right", format: "number" },
        { key: "cause", label: "Cause" },
        { key: "location", label: "Location" },
        { key: "estimatedLoss", label: "Estimated Loss", align: "right", format: "currency" },
        { key: "status", label: "Status", format: "status" },
      ];
      const items = byStatus(d.damagedProducts.filter((x) => inRange(x.createdAt, from, to)));
      rows = items.map((x) => ({
        reference: x.reference, date: x.createdAt, product: x.product?.name ?? "—", quantity: x.quantity, cause: x.cause.replace(/_/g, " "),
        location: x.location ?? "—", estimatedLoss: x.estimatedLoss ?? 0, status: DAMAGED_STATUS_LABELS[x.status],
      }));
      summary.push(
        { label: "Records", value: String(items.length) },
        { label: "Units damaged", value: String(items.reduce((a, x) => a + x.quantity, 0)) },
        { label: "Estimated loss", value: round2(items.reduce((a, x) => a + (x.estimatedLoss ?? 0), 0)).toFixed(2) },
        { label: "Pending review", value: String(items.filter((x) => x.status === "pending").length) },
      );
      break;
    }
  }

  return {
    type,
    title: titles[type],
    period: { from: from ?? undefined, to: to ?? undefined },
    generatedAt: nowIso(),
    columns,
    rows,
    summary,
    totalRows: rows.length,
  };
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function handleApiRequest(req: MockRequest, database: MockDb = defaultDb): MockResponse {
  const segments = req.path.split("/").filter(Boolean).map((s) => decodeURIComponent(s));
  const route = `${req.method} /${segments.join("/")}`;

  const user = parseToken(req.token);
  const isAuthRoute = segments[0] === "auth" && segments[1] === "login";
  if (!user && !isAuthRoute) {
    return fail(401, "Authentication required.", "UNAUTHORIZED");
  }

  const ctx: Ctx = { req, db: database, user, segments };

  for (const special of SPECIALS) {
    if (special.pattern.test(route)) return special.handler(ctx);
  }

  return handleResource(ctx);
}

export { parsePermission, RESERVATION_STATUS_LABELS };
