/**
 * In-memory mock database for the bundled `/api/v1` handlers.
 *
 * Deterministic (seeded PRNG) so every fresh server start produces the same
 * demo dataset. Replace with the real backend in production — nothing in
 * `src/features`, `src/services` or `src/components` imports this module.
 */
import { subDays } from "date-fns";

import {
  ADJUSTMENT_REASONS,
  DAMAGED_CAUSES,
  MOVEMENT_STATUSES,
  STOCK_IN_TYPES,
  STOCK_OUT_TYPES,
  DEFAULT_LOW_STOCK_THRESHOLD,
} from "@/lib/constants";
import { ROLE_PRESETS } from "@/lib/permissions";
import type { Category } from "@/features/categories/types/category.types";
import type { Product } from "@/features/products/types/product.types";

/**
 * Mock-internal product row. The UI manages only name/category/unit/min stock/status (spec p.2);
 * the seeded dataset still carries internal SKU/price columns used by mock derivations.
 */
export interface MockProduct extends Product {
  sku: string;
  costPrice: number;
  sellingPrice: number;
}
import type { Customer } from "@/features/customers/types/customer.types";
import type { User } from "@/features/users/types/user.types";
import type { Role } from "@/features/roles/types/role.types";
import type {
  Delivery,
  DeliveryStaff,
} from "@/features/deliveries/types/delivery.types";

import type { StockOutRecord } from "@/features/stock-out/types/stock-out.types";
import type { Verification as Count } from "@/features/verification/types/verification.types";
export type Verification = Omit<Count, "status" | "type"> & {
  status: "pending" | "approved" | "rejected";
  type: import("@/lib/constants").VerificationType;
};
import type { Reservation as LiveReservation } from "@/features/reservations/types/reservation.types";
export type Reservation = Omit<LiveReservation, "status" | "items" | "expiresAt"> & {
  status: "pending" | "approved" | "rejected" | "fulfilled" | "cancelled" | "expired";
  expiresAt: string;
};
import type { Adjustment as LiveAdjustment } from "@/features/adjustments/types/adjustment.types";
export type Adjustment = Omit<LiveAdjustment, "status" | "items"> & {
  status: "pending" | "approved" | "rejected";
  previousQuantity: number;
  newQuantity: number;
};
import type { DamagedProduct as LiveDamage } from "@/features/damaged-products/types/damaged-product.types";
export type DamagedProduct = LiveDamage & { status: NonNullable<LiveDamage["status"]> };
import type { AppNotification } from "@/features/notifications/types/notification.types";
import type { ActivityLog } from "@/features/activity-logs/types/activity-log.types";
import type { InventoryMovement } from "@/features/inventory/types/inventory.types";
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_STORE_SETTINGS,
  type NotificationSettings,
  type StoreSettings,
} from "@/features/settings/types/settings.types";

/* ------------------------------------------------------------------ */
/* Seeded random helpers                                               */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261202);
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const chance = (p: number) => rand() < p;
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]!;
const round2 = (n: number) => Math.round(n * 100) / 100;
const pad = (n: number, width = 5) => String(n).padStart(width, "0");

function weighted<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((acc, [, w]) => acc + w, 0);
  let r = rand() * total;
  for (const [key, w] of entries) {
    r -= w;
    if (r <= 0) return key;
  }
  return entries[entries.length - 1]![0];
}

const NOW = new Date();
function at(daysAgo: number, hourRange: [number, number] = [8, 19]): Date {
  const d = subDays(NOW, daysAgo);
  d.setHours(int(hourRange[0], hourRange[1]), int(0, 59), int(0, 59), 0);
  return d;
}
const iso = (d: Date) => d.toISOString();

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export interface MockUser extends User {
  password: string;
}

export interface MockDb {
  roles: Role[];
  users: MockUser[];
  categories: Category[];
  products: MockProduct[];
  customers: Customer[];
  deliveryStaff: DeliveryStaff[];
  stockIns: StockInRecord[];
  stockOuts: StockOutRecord[];
  deliveries: Delivery[];
  verifications: Verification[];
  reservations: Reservation[];
  adjustments: Adjustment[];
  damagedProducts: DamagedProduct[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  movements: InventoryMovement[];
  storeSettings: StoreSettings;
  notificationSettings: NotificationSettings;
  counters: Record<string, number>;
  sessions: Map<string, string>;
}

type Kind = "in" | "out" | "adj" | "dmg" | "rsv";

interface StockEvent {
  date: Date;
  kind: Kind;
  product: MockProduct;
  qty: number;
}

const CATEGORY_DEFS: { name: string; code: string; description: string; items: [string, number, number, string][] }[] = [
  {
    name: "Grains & Staples",
    code: "GRN",
    description: "Rice, flour, pulses and other pantry staples.",
    items: [
      ["Basmati Rice 5kg", 7.5, 9.5, "bag"],
      ["Long Grain Rice 25kg", 28, 34, "bag"],
      ["Wheat Flour 2kg", 2.1, 2.9, "kg"],
      ["Sugar 1kg", 1.1, 1.6, "kg"],
      ["Red Lentils 1kg", 2.4, 3.2, "kg"],
      ["Kidney Beans 1kg", 2.6, 3.4, "kg"],
      ["Spaghetti 500g", 1.0, 1.5, "pack"],
      ["Rolled Oats 500g", 2.2, 3.0, "pack"],
    ],
  },
  {
    name: "Beverages",
    code: "BEV",
    description: "Water, juices, sodas, tea and coffee.",
    items: [
      ["Bottled Water 500ml", 0.18, 0.3, "bottle"],
      ["Soda Cola 500ml", 0.45, 0.7, "bottle"],
      ["Soda Orange 500ml", 0.45, 0.7, "bottle"],
      ["Energy Drink 250ml", 1.3, 1.9, "bottle"],
      ["Instant Coffee 100g", 4.2, 6.0, "jar"],
      ["Black Tea 500g", 3.1, 4.6, "pack"],
      ["Green Tea 100 bags", 2.8, 4.0, "box"],
      ["Orange Juice 1L", 1.6, 2.4, "l"],
      ["Mango Juice 1L", 1.6, 2.4, "l"],
    ],
  },
  {
    name: "Dairy & Chilled",
    code: "DRY",
    description: "Milk, cheese, eggs and chilled goods.",
    items: [
      ["Fresh Milk 1L", 0.95, 1.3, "l"],
      ["Powdered Milk 400g", 4.5, 6.2, "box"],
      ["Natural Yogurt 500ml", 1.4, 2.0, "ml"],
      ["Cheddar Cheese 200g", 3.2, 4.5, "pack"],
      ["Butter 250g", 2.6, 3.6, "pack"],
      ["Eggs (tray of 30)", 4.8, 6.4, "tray"],
      ["Plain Bread 400g", 0.7, 1.1, "pcs"],
    ],
  },
  {
    name: "Snacks & Confectionery",
    code: "SNK",
    description: "Crisps, biscuits, chocolate and sweets.",
    items: [
      ["Potato Crisps 150g", 1.3, 1.9, "pack"],
      ["Chocolate Bar 50g", 0.9, 1.4, "pcs"],
      ["Digestive Biscuits 200g", 1.2, 1.8, "pack"],
      ["Salted Peanuts 100g", 0.8, 1.3, "pack"],
      ["Instant Noodles 85g", 0.35, 0.6, "pack"],
      ["Popcorn 80g", 0.9, 1.4, "pack"],
      ["Fruit Gummies 120g", 1.1, 1.7, "pack"],
      ["Peanut Butter 350g", 2.9, 4.0, "jar"],
    ],
  },
  {
    name: "Household",
    code: "HHD",
    description: "Cleaning supplies and home essentials.",
    items: [
      ["Detergent Powder 1kg", 2.4, 3.4, "kg"],
      ["Dish Soap 500ml", 1.1, 1.7, "bottle"],
      ["Bathing Soap 90g", 0.5, 0.9, "pcs"],
      ["Bleach 1L", 1.0, 1.5, "bottle"],
      ["Toilet Paper 4 rolls", 1.6, 2.4, "roll"],
      ["Trash Bags 30L", 1.9, 2.7, "pack"],
      ["Aluminum Foil 5m", 1.8, 2.6, "roll"],
      ["Air Freshener 300ml", 2.2, 3.1, "bottle"],
      ["Mosquito Coils 10pk", 1.2, 1.8, "box"],
      ["Matches (box)", 0.2, 0.4, "box"],
    ],
  },
  {
    name: "Personal Care",
    code: "PCR",
    description: "Hygiene and grooming products.",
    items: [
      ["Toothpaste 100ml", 1.4, 2.1, "pcs"],
      ["Toothbrush", 0.6, 1.0, "pcs"],
      ["Shampoo 400ml", 2.8, 4.0, "bottle"],
      ["Hand Sanitizer 250ml", 1.5, 2.3, "bottle"],
      ["Deodorant 150ml", 2.0, 2.9, "bottle"],
      ["Face Masks 10pk", 1.1, 1.7, "pack"],
      ["Body Lotion 400ml", 3.0, 4.3, "bottle"],
      ["Disposable Razor 5pk", 2.6, 3.7, "pack"],
    ],
  },
  {
    name: "Canned & Packaged",
    code: "CND",
    description: "Canned goods and cooking essentials.",
    items: [
      ["Canned Tomatoes 400g", 0.9, 1.4, "pcs"],
      ["Tuna Chunks 160g", 1.6, 2.3, "pcs"],
      ["Sweet Corn 340g", 1.1, 1.6, "pcs"],
      ["Cooking Oil 1L", 2.3, 3.2, "l"],
      ["Cooking Oil 5L", 9.8, 13.5, "l"],
      ["Tomato Paste 210g", 0.7, 1.1, "pcs"],
    ],
  },
  {
    name: "Stationery & Electronics",
    code: "STE",
    description: "Office supplies and small electronics.",
    items: [
      ["AA Batteries 4pk", 1.8, 2.7, "pack"],
      ["LED Bulb 9W", 1.5, 2.3, "pcs"],
      ["Extension Cable 5m", 4.5, 6.5, "pcs"],
      ["Notebook A5", 1.2, 1.9, "pcs"],
      ["Ballpoint Pen (blue)", 0.3, 0.6, "pcs"],
      ["Phone Charger 18W", 6.5, 9.5, "pcs"],
    ],
  },
];

const CUSTOMER_NAMES = [
  ["Amina Hassan", "individual"], ["Fatima Omar", "individual"], ["Hawa Abdi", "individual"],
  ["Mohamed Ali", "individual"], ["Warsame Ibrahim", "individual"], ["Asha Farah", "individual"],
  ["Sahra Ismail", "individual"], ["Jama Abdulle", "individual"], ["Khadija Said", "individual"],
  ["Omar Osman", "individual"], ["Layla Nur", "individual"], ["Abdullahi Mohamed", "individual"],
  ["Zeinab Yusuf", "individual"], ["Hodan Ahmed", "individual"], ["Faisal Abdirahman", "individual"],
  ["Muna Hussein", "individual"], ["Yusuf Khalif", "individual"], ["Sadia Roble", "individual"],
  ["Ibrahim Daud", "individual"], ["Nadifa Hasan", "individual"], ["Mustafe Geedi", "individual"],
  ["Fadumo Aden", "individual"], ["Hibo Maxamed", "individual"], ["Liban Ali", "individual"],
  ["Hargeisa Wholesale Ltd.", "business"], ["Nairobi Mini Market", "business"],
  ["Juba Electronics", "business"], ["Berbera Trading Co.", "business"],
  ["Wadani Restaurant", "business"], ["Sahra Boutique", "business"],
] as const;

const CITIES = ["Hargeisa", "Nairobi", "Mogadishu", "Addis Ababa", "Djibouti", "Berbera", "Burao", "Kampala"];
const COUNTRIES = ["Somaliland", "Kenya", "Somalia", "Ethiopia", "Djibouti", "Uganda"];
const SUPPLIER_NAMES = [
  "Nairobi Wholesale Distributors",
  "Hargeisa Trading Co.",
  "Berbera Imports Ltd.",
  "East Africa Foods",
  "Gulf General Merchandise",
  "Local Farm Collective",
];
const STAFF_NAMES = [
  "Abdirahman Farah", "Grace Wanjiru", "Samatar Cali", "Peter Mwangi",
  "Yasin Nuur", "Amina Osman",
];

const USER_DEFS: { name: string; email: string; role: string; phone: string; password?: string }[] = [
  { name: "Suldaan Ahmed", email: "admin@stockflow.io", role: "Super Admin", phone: "+254 700 111 222", password: "admin123" },
  { name: "Layla Jama", email: "manager@stockflow.io", role: "Manager", phone: "+254 700 222 333" },
  { name: "Hassan Omar", email: "hassan@stockflow.io", role: "Storekeeper", phone: "+252 63 442 1100" },
  { name: "Maryam Yusuf", email: "maryam@stockflow.io", role: "Storekeeper", phone: "+252 63 442 1101" },
  { name: "Abdirahman Farah", email: "rider1@stockflow.io", role: "Storekeeper", phone: "+252 63 555 0101" },
  { name: "Grace Wanjiru", email: "rider2@stockflow.io", role: "Storekeeper", phone: "+254 712 555 0102" },
  { name: "Ahmed Nur", email: "accounts@stockflow.io", role: "Manager", phone: "+252 63 442 1102" },
  { name: "View Only", email: "viewer@stockflow.io", role: "Storekeeper", phone: "+252 63 442 1103" },
];

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

export function createDb(): MockDb {
  const counters: Record<string, number> = {};
  const nextRef = (prefix: string) => {
    counters[prefix] = (counters[prefix] ?? 0) + 1;
    return `${prefix}-${pad(counters[prefix]!)}`;
  };
  let idCounter = 0;
  const uid = (prefix: string) => `${prefix}_${(++idCounter).toString(36).padStart(6, "0")}`;

  /* Roles */
  const roles: Role[] = Object.keys(ROLE_PRESETS).map((name, index) => ({
    id: uid("role"),
    name,
    description: `${name} role with ${ROLE_PRESETS[name]!.length} permissions.`,
    permissions: [...ROLE_PRESETS[name]!],
    userCount: 0,
    isSystem: index === 0,
    createdAt: iso(at(120 + index)),
    updatedAt: iso(at(120 + index)),
  }));

  /* Users */
  const users: MockUser[] = USER_DEFS.map((def, index) => {
    const role = roles.find((r) => r.name === def.role)!;
    const created = at(90 - index * 3);
    return {
      id: uid("usr"),
      name: def.name,
      email: def.email,
      phone: def.phone,
      roleId: role.id,
      role: { id: role.id, name: role.name },
      status: "active",
      avatarUrl: null,
      lastLoginAt: iso(at(index % 4, [7, 20])),
      createdAt: iso(created),
      updatedAt: iso(created),
      password: def.password ?? "password123",
    };
  });
  for (const role of roles) role.userCount = users.filter((u) => u.roleId === role.id).length;

  const staffUsers = users.filter((u) => u.role.name !== "Viewer");
  const actor = () => {
    const u = pick(staffUsers);
    return { id: u.id, name: u.name };
  };

  /* Categories & products */
  const categories: Category[] = CATEGORY_DEFS.map((def, index) => ({
    id: uid("cat"),
    name: def.name,
    slug: def.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    description: def.description,
    status: index === 7 ? "inactive" : "active",
    productCount: 0,
    createdAt: iso(at(100 - index)),
    updatedAt: iso(at(100 - index)),
  }));

  const products: MockProduct[] = [];
  CATEGORY_DEFS.forEach((def, catIndex) => {
    const category = categories[catIndex]!;
    def.items.forEach(([name, costMin, costMax, unit], itemIndex) => {
      const costPrice = round2(costMin + rand() * (costMax - costMin));
      const sellingPrice = round2(costPrice * (1.15 + rand() * 0.35));
      const created = at(80 - (catIndex * 3 + itemIndex) % 60);
      products.push({
        id: uid("prd"),
        name,
        sku: `${def.code}-${pad(itemIndex + 1, 3)}`,
        barcode: chance(0.6) ? String(int(10 ** 11, 10 ** 12 - 1)) : null,
        description: `${name} — ${def.name}.`,
        categoryId: category.id,
        category: { id: category.id, name: category.name },
        unit: unit as Product["unit"],
        costPrice,
        sellingPrice,
        quantity: 0, // computed below
        minStockLevel: int(5, 20),
        reorderQuantity: int(20, 60),
        status: "active",
        imageUrl: null,
        location: pick(["Main Warehouse", "Store Front", "Backup Storage"]),
        supplier: pick(SUPPLIER_NAMES),
        createdAt: iso(created),
        updatedAt: iso(created),
      });
    });
  });
  for (const category of categories) category.productCount = products.filter((p) => p.categoryId === category.id).length;

  /* Customers */
  const customers: Customer[] = CUSTOMER_NAMES.map(([name, type], index) => {
    const city = CITIES[index % CITIES.length]!;
    const created = at(70 - (index % 50));
    return {
      id: uid("cus"),
      name,
      type: type as Customer["type"],
      email: type === "business"
        ? `${name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12)}@example.com`
        : `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
      phone: `+${int(250, 254)} ${int(600, 799)} ${pad(int(0, 999999), 6)}`,
      address: `${int(1, 200)} ${pick(["Main Street", "Hospital Road", "Market Avenue", "Airport Road", "Wadada Weyn"])}`,
      city,
      country: COUNTRIES[index % COUNTRIES.length],
      status: index === 27 ? "inactive" : "active",
      notes: chance(0.3) ? "Prefers afternoon deliveries." : null,
      totalOrders: 0,
      totalDelivered: 0,
      outstandingBalance: 0,
      lastOrderAt: null,
      createdAt: iso(created),
      updatedAt: iso(created),
    };
  });

  /* Delivery staff */
  const deliveryStaff: DeliveryStaff[] = STAFF_NAMES.map((name, index) => ({
    id: uid("dst"),
    name,
    phone: `+252 63 ${pad(int(100000, 999999), 6)}`,
    email: chance(0.6) ? `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com` : null,
    vehicleType: pick(["motorbike", "van", "motorbike", "bicycle", "van", "motorbike"] as const),
    vehiclePlate: chance(0.7) ? `${pick(["KAA", "HSA", "BRB", "NBO"])} ${int(100, 999)}${pick(["A", "B", "C", "K"])}` : null,
    status: index === 5 ? "inactive" : "active",
    activeDeliveries: 0,
    totalDelivered: 0,
    avatarUrl: null,
    createdAt: iso(at(60 - index * 2)),
    updatedAt: iso(at(60 - index * 2)),
  }));

  /* Stock events → records & movements -------------------------------- */
  const events: StockEvent[] = [];
  const outOfStockIdx = new Set([2, 17, 23, 31, 44, 52]);
  const lowStockIdx = new Set([5, 9, 14, 20, 27, 35, 40, 48, 57]);

  products.forEach((product, index) => {
    const n = int(2, 6);
    for (let i = 0; i < n; i++) {
      const roll = rand();
      const kind: Kind = roll < 0.36 ? "in" : roll < 0.74 ? "out" : roll < 0.84 ? "adj" : roll < 0.92 ? "dmg" : "rsv";
      const qty = kind === "in" ? int(6, 50) : kind === "out" ? int(1, 12) : kind === "adj" ? int(1, 6) : int(1, 4);
      events.push({ date: at(int(0, 45)), kind, product, qty });
    }
    if (outOfStockIdx.has(index)) events.push({ date: at(int(0, 3)), kind: "out", product, qty: 999 });
    if (lowStockIdx.has(index)) events.push({ date: at(int(0, 4)), kind: "out", product, qty: -1 }); // -1 = "leave ≤ min"
  });
  events.sort((a, b) => a.date.getTime() - b.date.getTime());

  const balances = new Map<string, number>(products.map((p) => [p.id, int(20, 120)]));
  const stockIns: StockInRecord[] = [];
  const stockOuts: StockOutRecord[] = [];
  const deliveries: Delivery[] = [];
  const adjustments: Adjustment[] = [];
  const damagedProducts: DamagedProduct[] = [];
  const reservations: Reservation[] = [];
  const movements: InventoryMovement[] = [];
  const activityLogs: ActivityLog[] = [];

  const pushMovement = (
    product: MockProduct,
    type: InventoryMovement["type"],
    signedQty: number,
    balanceAfter: number,
    date: Date,
    reference: string | null,
    note?: string | null,
  ) => {
    movements.push({
      id: uid("mv"),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      type,
      quantity: signedQty,
      balanceAfter,
      reference,
      note: note ?? null,
      location: product.location ?? null,
      userName: actor().name,
      createdAt: iso(date),
      updatedAt: iso(date),
    });
  };

  const log = (action: ActivityLog["action"], entity: string, entityId: string, description: string, date: Date, userName?: string) => {
    activityLogs.push({
      id: uid("log"),
      userId: null,
      userName: userName ?? actor().name,
      action,
      entity,
      entityId,
      description,
      ipAddress: `10.0.${int(0, 255)}.${int(1, 254)}`,
      userAgent: "Mozilla/5.0 (Mock)",
      createdAt: iso(date),
    });
  };

  for (const event of events) {
    const { product, date } = event;
    const balance = balances.get(product.id) ?? 0;

    if (event.kind === "in") {
      const type = weighted<StockInRecord["type"]>({ purchase: 70, customer_return: 10, transfer_in: 12, opening_balance: 8 });
      const unitCost = round2(product.costPrice * (0.92 + rand() * 0.16));
      const record: StockInRecord = {
        id: uid("stk"),
        reference: nextRef("SI"),
        type,
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        quantity: event.qty,
        unitCost,
        totalCost: round2(unitCost * event.qty),
        supplierName: type === "purchase" ? product.supplier ?? pick(SUPPLIER_NAMES) : null,
        customerId: type === "customer_return" ? pick(customers).id : null,
        customer: null,
        sourceLocation: type === "transfer_in" ? pick(["Backup Storage", "Branch Store — Berbera", "Central Depot"]) : null,
        destinationLocation: "Main Warehouse",
        invoiceNumber: type === "purchase" ? `INV-${int(10000, 99999)}` : null,
        note: null,
        status: "completed",
        receivedBy: actor().name,
        receivedAt: iso(date),
        createdAt: iso(date),
        updatedAt: iso(date),
      };
      if (record.customerId) record.customer = { id: record.customerId, name: customers.find((c) => c.id === record.customerId)!.name };
      stockIns.push(record);
      const newBalance = balance + event.qty;
      balances.set(product.id, newBalance);
      pushMovement(product, type === "customer_return" ? "return" : type === "opening_balance" ? "opening_balance" : "stock_in", event.qty, newBalance, date, record.reference);
      log("create", "stock_in", record.id, `Received ${event.qty} ${product.unit} of ${product.name} (${record.reference})`, date);
    } else if (event.kind === "out") {
      let qty = event.qty;
      if (qty === 999) qty = balance; // drain to zero
      if (qty === -1) qty = Math.max(0, balance - int(0, product.minStockLevel)); // leave ≤ min
      if (qty <= 0) continue;
      const type = weighted<StockOutRecord["type"]>({ credit_sale: 42, cash_sale: 30, delivery: 15, sample: 6, transfer_out: 7 });
      const customer = type === "credit_sale" || type === "delivery" ? pick(customers) : null;
      const staff = type === "delivery" ? pick(deliveryStaff.filter((s) => s.status === "active")) : null;
      const record: StockOutRecord = {
        id: uid("sto"),
        reference: nextRef("SO"),
        type,
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        quantity: qty,
        unitPrice: type === "sample" ? null : product.sellingPrice,
        totalAmount: type === "sample" ? null : round2(product.sellingPrice * qty),
        customerId: customer?.id ?? null,
        customer: customer ? { id: customer.id, name: customer.name } : null,
        customerName: type === "cash_sale" || type === "sample" ? pick(["Walk-in customer", "Cash sale", pick(CUSTOMER_NAMES)[0]]) : null,
        deliveryStaffId: staff?.id ?? null,
        deliveryStaff: staff ? { id: staff.id, name: staff.name } : null,
        destination: type === "transfer_out" ? pick(["Branch Store — Burao", "Branch Store — Berbera", "Cold Room"]) : type === "delivery" && customer ? `${customer.address}, ${customer.city}` : null,
        deliveryId: null,
        note: null,
        status: "completed",
        createdBy: actor().name,
        issuedAt: iso(date),
        createdAt: iso(date),
        updatedAt: iso(date),
      };
      stockOuts.push(record);

      if (type === "delivery" && customer && staff) {
        const ageDays = Math.floor((NOW.getTime() - date.getTime()) / 86_400_000);
        const status: Delivery["status"] = ageDays > 2 ? (chance(0.9) ? "delivered" : "failed") : weighted({ pending: 30, assigned: 35, in_transit: 35 });
        const delivery: Delivery = {
          id: uid("dlv"),
          reference: nextRef("DLV"),
          stockOutId: record.id,
          customerId: customer.id,
          customer: { id: customer.id, name: customer.name, phone: customer.phone },
          customerAddress: `${customer.address}, ${customer.city}`,
          deliveryStaffId: staff.id,
          deliveryStaff: { id: staff.id, name: staff.name, phone: staff.phone },
          items: [{ id: uid("it"), productId: product.id, productName: product.name, sku: product.sku, quantity: qty, unit: product.unit }],
          totalItems: qty,
          status,
          scheduledAt: iso(date),
          deliveredAt: status === "delivered" ? iso(new Date(date.getTime() + int(1, 6) * 3_600_000)) : null,
          failedReason: status === "failed" ? pick(["Customer unavailable", "Wrong address", "Vehicle breakdown"]) : null,
          note: null,
          createdBy: record.createdBy,
          createdAt: iso(date),
          updatedAt: iso(date),
        };
        deliveries.push(delivery);
        record.deliveryId = delivery.id;
      }

      const newBalance = Math.max(0, balance - qty);
      balances.set(product.id, newBalance);
      pushMovement(product, "stock_out", -qty, newBalance, date, record.reference);
      log("create", "stock_out", record.id, `Issued ${qty} ${product.unit} of ${product.name} (${record.reference})`, date);
    } else if (event.kind === "adj") {
      const type = weighted<Adjustment["type"]>({ increase: 35, decrease: 45 });
      const signed = type === "increase" ? event.qty : type === "decrease" ? -event.qty : 0;
      const newBalance = Math.max(0, balance + signed);
      const ageDays = Math.floor((NOW.getTime() - date.getTime()) / 86_400_000);
      const record: Adjustment = {
        id: uid("adj"),
        reference: nextRef("ADJ"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        type,
        quantity: event.qty,
        reason: pick(ADJUSTMENT_REASONS),
        previousQuantity: balance,
        newQuantity: newBalance,
        note: null,
        status: ageDays > 3 ? "approved" : weighted({ pending: 70, approved: 30 }),
        requestedBy: actor(),
        reviewedBy: ageDays > 3 ? actor() : null,
        reviewedAt: ageDays > 3 ? iso(new Date(date.getTime() + 3_600_000 * 5)) : null,
        reviewNote: null,
        createdAt: iso(date),
        updatedAt: iso(date),
      };
      adjustments.push(record);
      balances.set(product.id, newBalance);
      pushMovement(product, "adjustment", newBalance - balance, newBalance, date, record.reference);
      log("create", "adjustment", record.id, `Requested ${type} of ${record.quantity} ${product.unit} for ${product.name} (${record.reference})`, date);
    } else if (event.kind === "dmg") {
      const newBalance = Math.max(0, balance - event.qty);
      const ageDays = Math.floor((NOW.getTime() - date.getTime()) / 86_400_000);
      const record: DamagedProduct = {
        id: uid("dmg"),
        reference: nextRef("DMG"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        quantity: event.qty,
        cause: pick(DAMAGED_CAUSES),
        location: product.location ?? "Main Warehouse",
        estimatedLoss: round2(event.qty * product.costPrice),
        reportedBy: actor(),
        note: null,
        status: ageDays > 4 ? "approved" : weighted({ pending: 60, approved: 30, rejected: 10 }),
        reviewedBy: ageDays > 4 ? actor() : null,
        reviewedAt: ageDays > 4 ? iso(new Date(date.getTime() + 3_600_000 * 8)) : null,
        reviewNote: null,
        disposalMethod: ageDays > 8 ? pick(["written_off", "destroyed", "returned_to_supplier"] as const) : null,
        disposedAt: ageDays > 8 ? iso(new Date(date.getTime() + 86_400_000)) : null,
        createdAt: iso(date),
        updatedAt: iso(date),
      };
      damagedProducts.push(record);
      balances.set(product.id, newBalance);
      pushMovement(product, "damage", -event.qty, newBalance, date, record.reference);
      log("create", "damaged_product", record.id, `Reported ${event.qty} ${product.unit} of ${product.name} damaged (${record.reference})`, date);
    } else {
      const newBalance = Math.max(0, balance - event.qty);
      const ageDays = Math.floor((NOW.getTime() - date.getTime()) / 86_400_000);
      const customer = pick(customers);
      const fulfilled = ageDays > 5;
      const record: Reservation = {
        id: uid("rsv"),
        reference: nextRef("RSV"),
        productId: product.id,
        product: { id: product.id, name: product.name },
        sku: product.sku,
        unit: product.unit,
        customerId: customer.id,
        customer: { id: customer.id, name: customer.name },
        quantity: event.qty,
        reservedAt: iso(date),
        expiresAt: iso(new Date(date.getTime() + 7 * 86_400_000)),
        status: fulfilled ? "fulfilled" : weighted({ pending: 40, approved: 40, cancelled: 10, rejected: 10 }),
        note: null,
        approvedBy: fulfilled || chance(0.5) ? actor() : null,
        approvedAt: fulfilled ? iso(new Date(date.getTime() + 86_400_000)) : null,
        fulfilledAt: fulfilled ? iso(new Date(date.getTime() + 2 * 86_400_000)) : null,
        cancellationReason: null,
        createdAt: iso(date),
        updatedAt: iso(date),
      };
      reservations.push(record);
      if (fulfilled) {
        balances.set(product.id, newBalance);
        pushMovement(product, "reservation", -event.qty, newBalance, new Date(date.getTime() + 2 * 86_400_000), record.reference, "Reservation fulfilled");
      }
      log(fulfilled ? "fulfill" : "create", "reservation", record.id, `${fulfilled ? "Fulfilled" : "Reserved"} ${event.qty} ${product.unit} of ${product.name} for ${customer.name} (${record.reference})`, date);
    }
  }

  // Extra pending reservations (not tied to movements)
  for (let i = 0; i < 5; i++) {
    const product = pick(products);
    const customer = pick(customers);
    const date = at(int(0, 4));
    reservations.push({
      id: uid("rsv"),
      reference: nextRef("RSV"),
      productId: product.id,
      product: { id: product.id, name: product.name },
      sku: product.sku,
      unit: product.unit,
      customerId: customer.id,
      customer: { id: customer.id, name: customer.name },
      quantity: int(1, 6),
      reservedAt: iso(date),
      expiresAt: iso(new Date(date.getTime() + int(3, 10) * 86_400_000)),
      status: weighted({ pending: 55, approved: 45 }),
      note: null,
      approvedBy: null,
      approvedAt: null,
      fulfilledAt: null,
      cancellationReason: null,
      createdAt: iso(date),
      updatedAt: iso(date),
    });
  }

  // Finalise product quantities & derived aggregates
  for (const product of products) product.quantity = balances.get(product.id) ?? 0;
  movements.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  for (const customer of customers) {
    const outs = stockOuts.filter((s) => s.customerId === customer.id);
    customer.totalOrders = outs.length + deliveries.filter((d) => d.customerId === customer.id).length;
    customer.outstandingBalance = round2(outs.filter((s) => s.type === "credit_sale").reduce((acc, s) => acc + (s.totalAmount ?? 0), 0) * (chance(0.5) ? 1 : 0.4));
    customer.lastOrderAt = outs[0]?.issuedAt ?? null;
  }
  for (const staff of deliveryStaff) {
    const own = deliveries.filter((d) => d.deliveryStaffId === staff.id);
    staff.activeDeliveries = own.filter((d) => ["pending", "assigned", "in_transit"].includes(d.status)).length;
    staff.totalDelivered = own.filter((d) => d.status === "delivered").length;
  }

  /* Verifications ---------------------------------------------------- */
  const verifications: Verification[] = [];
  for (let i = 0; i < 18; i++) {
    const type = weighted<Verification["type"]>({ stock_in: 35, stock_out: 35, delivery: 15, adjustment: 10, reservation: 5 });
    let sourceRef = "";
    let sourceProductId: string | undefined;
    if (type === "stock_in") { const s = pick(stockIns); sourceRef = s.reference; sourceProductId = s.productId; }
    else if (type === "stock_out") { const s = pick(stockOuts); sourceRef = s.reference; sourceProductId = s.productId; }
    else if (type === "delivery") { const d = pick(deliveries); sourceRef = d.reference; sourceProductId = d.items[0]?.productId; }
    else if (type === "adjustment") { const a = pick(adjustments); sourceRef = a.reference; sourceProductId = a.productId; }
    else { const r = pick(reservations); sourceRef = r.reference; sourceProductId = r.productId; }
    const product = products.find((p) => p.id === sourceProductId) ?? pick(products);
    const ageDays = int(0, 20);
    const date = at(ageDays);
    const status: Verification["status"] = ageDays > 2 ? weighted({ approved: 75, rejected: 25 }) : weighted({ pending: 70, approved: 30 });
    const expected = int(1, 30);
    const received = status === "rejected" ? Math.max(0, expected - int(1, 5)) : expected;
    const ref = nextRef("VRF");
    verifications.push({
      id: uid("vrf"),
      reference: ref,
      type,
      relatedRecordId: null,
      relatedReference: sourceRef,
      items: [{ id: uid("it"), productId: product.id, productName: product.name, sku: product.sku, expectedQuantity: expected, receivedQuantity: status === "pending" ? null : received, note: status === "rejected" ? "Quantity mismatch" : null }],
      totalExpected: expected,
      totalVerified: status === "pending" ? null : received,
      status,
      note: null,
      reviewerNote: status === "rejected" ? "Shortage detected during verification." : null,
      requestedBy: actor(),
      verifiedBy: status === "pending" ? null : actor(),
      verifiedAt: status === "pending" ? null : iso(new Date(date.getTime() + 3_600_000 * int(1, 20))),
      createdAt: iso(date),
      updatedAt: iso(date),
    });
    log(status === "pending" ? "create" : status === "approved" ? "approve" : "reject", "verification", ref, `Verification ${ref} for ${type.replace("_", " ")} — ${status}`, date);
  }

  /* Login activity --------------------------------------------------- */
  for (const user of users) {
    log("login", "auth", user.id, `${user.name} signed in`, new Date(user.lastLoginAt ?? NOW), user.name);
  }
  activityLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  /* Notifications ---------------------------------------------------- */
  const notifications: AppNotification[] = [];
  const lowItems = products.filter((p) => p.quantity > 0 && p.quantity <= p.minStockLevel).slice(0, 4);
  const outItems = products.filter((p) => p.quantity <= 0).slice(0, 4);
  lowItems.forEach((p, i) => notifications.push(notif("low_stock", `Low stock: ${p.name}`, `Only ${p.quantity} ${p.unit} left (min ${p.minStockLevel}). Reorder soon.`, `/inventory/${p.id}`, i < 2, at(i))));
  outItems.forEach((p, i) => notifications.push(notif("out_of_stock", `Out of stock: ${p.name}`, `${p.name} (${p.sku}) has reached zero quantity.`, `/inventory/${p.id}`, i < 1, at(i + 1))));
  deliveries.filter((d) => d.status === "failed").slice(0, 2).forEach((d, i) => notifications.push(notif("delivery", `Delivery ${d.reference} failed`, `${d.failedReason ?? "Unknown reason"} — customer ${d.customer.name}.`, `/deliveries/${d.id}`, false, at(i))));
  verifications.filter((v) => v.status === "pending").slice(0, 3).forEach((v, i) => notifications.push(notif("verification", `Verification ${v.reference} awaiting review`, `${v.items.length} item(s) to verify (${v.type.replace("_", " ")}).`, `/verification/${v.id}`, false, at(i))));
  reservations.filter((r) => r.status === "pending").slice(0, 2).forEach((r, i) => notifications.push(notif("reservation", `Reservation ${r.reference} pending`, `${r.customer?.name} reserved ${r.quantity} × ${r.product?.name}.`, `/reservations/${r.id}`, i === 0, at(i + 1))));
  adjustments.filter((a) => a.status === "pending").slice(0, 2).forEach((a, i) => notifications.push(notif("adjustment", `Adjustment ${a.reference} needs approval`, `${a.type} of ${a.quantity} ${a.unit} for ${a.product?.name}.`, `/adjustments/${a.id}`, true, at(i + 2))));
  notifications.push(notif("system", "Welcome to StockFlow", "Your inventory workspace is ready. Explore the dashboard to get started.", "/dashboard", true, at(30)));
  notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function notif(type: AppNotification["type"], title: string, message: string, link: string, read: boolean, date: Date): AppNotification {
    return { id: uid("ntf"), title, message, type, read, link, actor: null, createdAt: iso(date), updatedAt: iso(date) };
  }

  return {
    roles,
    users,
    categories,
    products,
    customers,
    deliveryStaff,
    stockIns,
    stockOuts,
    deliveries,
    verifications,
    reservations,
    adjustments,
    damagedProducts,
    notifications,
    activityLogs,
    movements,
    storeSettings: { ...DEFAULT_STORE_SETTINGS, lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD },
    notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
    counters,
    sessions: new Map(),
  };
}

/* Persist across HMR reloads in development. */
const globalForDb = globalThis as unknown as { __stockflowMockDb?: MockDb };

export const db: MockDb = globalForDb.__stockflowMockDb ?? createDb();
globalForDb.__stockflowMockDb = db;

export function resetDb(): MockDb {
  const fresh = createDb();
  Object.assign(globalForDb, { __stockflowMockDb: fresh });
  return fresh;
}

export { MOVEMENT_STATUSES, STOCK_IN_TYPES, STOCK_OUT_TYPES };

import type { BaseEntity as StockInBase, NamedRef as StockInParty } from "@/types/common.types";

import type { MovementStatus as StockInStatus, ProductUnit as StockInUnit, StockInType as DemoStockInType } from "@/lib/constants";

export interface StockInRecord extends StockInBase {
  reference: string;
  type: DemoStockInType;
  productId: string;
  product?: StockInParty;
  sku?: string | null;
  unit?: StockInUnit;
  quantity: number;
  /** Out of scope (price-derived) — may be returned by the API, never rendered or submitted. */
  unitCost?: number;
  totalCost?: number;
  supplierName?: string | null;
  customerId?: string | null;
  customer?: StockInParty | null;
  sourceLocation?: string | null;
  destinationLocation?: string | null;
  invoiceNumber?: string | null;
  note?: string | null;
  status: StockInStatus;
  receivedBy?: string | null;
  receivedAt: string;
}
