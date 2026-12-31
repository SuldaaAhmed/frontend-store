/**
 * Permission model: every permission is `<module>.<action>`.
 * The same strings are used by the backend (role → permissions) and the
 * frontend (navigation filtering, guards, action visibility).
 */

export type PermissionModule =
  | "dashboard" | "products" | "categories" | "inventory" | "stock_in" | "stock_out"
  | "adjustments" | "damaged_products" | "stock_verification" | "reservations" | "customers" | "sales"
  | "pod" | "delivery_staff" | "deliveries" | "transfers" | "users" | "roles" | "reports"
  | "notifications" | "activity_logs" | "settings" | "pdf";

export type PermissionAction =
  | "read" | "create" | "update" | "delete" | "approve" | "complete" | "cancel"
  | "history" | "reset_password" | "assign_permissions" | "update_status" | "confirm_received"
  | "export" | "manage";

export type Permission = `${PermissionModule}.${PermissionAction}`;

/** Convenience accessor: `PERMISSIONS.PRODUCT_VIEW` === "product:view". */
function p(module: PermissionModule, action: PermissionAction): Permission {
  return `${module}.${action}`;
}

export const PERMISSIONS = {
  DASHBOARD_VIEW: p("dashboard", "read"),

  PRODUCT_VIEW: p("products", "read"),
  PRODUCT_CREATE: p("products", "create"),
  PRODUCT_UPDATE: p("products", "update"),
  PRODUCT_DELETE: p("products", "delete"),

  CATEGORY_VIEW: p("categories", "read"),
  CATEGORY_CREATE: p("categories", "create"),
  CATEGORY_UPDATE: p("categories", "update"),
  CATEGORY_DELETE: p("categories", "delete"),

  SALES_VIEW: p("sales", "read"),
  SALES_CREATE: p("sales", "create"),
  SALES_UPDATE: p("sales", "update"),
  CUSTOMER_VIEW: p("customers", "read"),
  CUSTOMER_CREATE: p("customers", "create"),
  CUSTOMER_UPDATE: p("customers", "update"),
  CUSTOMER_DELETE: p("customers", "delete"),

  INVENTORY_VIEW: p("inventory", "read"),
  INVENTORY_UPDATE: p("inventory", "history"),

  STOCK_IN_VIEW: p("stock_in", "read"),
  STOCK_IN_CREATE: p("stock_in", "create"),
  STOCK_IN_UPDATE: p("stock_in", "update"),
  STOCK_IN_DELETE: p("stock_in", "delete"),

  STOCK_OUT_VIEW: p("stock_out", "read"),
  STOCK_OUT_CREATE: p("stock_out", "create"),
  STOCK_OUT_UPDATE: p("stock_out", "update"),
  STOCK_OUT_DELETE: p("stock_out", "delete"),

  DELIVERY_STAFF_VIEW: p("delivery_staff", "read"),
  POD_VIEW: p("pod", "read"),
  POD_CREATE: p("pod", "create"),
  POD_MANAGE: p("pod", "manage"),
  DELIVERY_VIEW: p("deliveries", "read"),
  DELIVERY_CREATE: p("delivery_staff", "create"),
  DELIVERY_UPDATE: p("deliveries", "update_status"),
  DELIVERY_DELETE: p("delivery_staff", "delete"),
  DELIVERY_MANAGE: p("delivery_staff", "update"),

  VERIFICATION_VIEW: p("stock_verification", "read"),
  VERIFICATION_CREATE: p("stock_verification", "create"),
  VERIFICATION_UPDATE: p("stock_verification", "update"),
  VERIFICATION_APPROVE: p("stock_verification", "complete"),
  VERIFICATION_REJECT: p("stock_verification", "update"),

  RESERVATION_VIEW: p("reservations", "read"),
  RESERVATION_CREATE: p("reservations", "create"),
  RESERVATION_UPDATE: p("reservations", "update"),
  RESERVATION_APPROVE: p("reservations", "update"),
  RESERVATION_REJECT: p("reservations", "cancel"),
  RESERVATION_FULFILL: p("reservations", "update"),
  RESERVATION_CANCEL: p("reservations", "cancel"),

  ADJUSTMENT_VIEW: p("adjustments", "read"),
  ADJUSTMENT_CREATE: p("adjustments", "create"),
  ADJUSTMENT_UPDATE: p("adjustments", "update"),
  ADJUSTMENT_APPROVE: p("adjustments", "approve"),
  ADJUSTMENT_REJECT: p("adjustments", "update"),

  DAMAGED_PRODUCT_VIEW: p("damaged_products", "read"),
  DAMAGED_PRODUCT_CREATE: p("damaged_products", "create"),
  DAMAGED_PRODUCT_UPDATE: p("damaged_products", "update"),
  DAMAGED_PRODUCT_DELETE: p("damaged_products", "delete"),
  DAMAGED_PRODUCT_APPROVE: p("damaged_products", "update"),
  DAMAGED_PRODUCT_REJECT: p("damaged_products", "update"),

  NOTIFICATION_VIEW: p("notifications", "read"),
  NOTIFICATION_MANAGE: p("notifications", "manage"),

  ACTIVITY_LOG_VIEW: p("activity_logs", "read"),

  REPORT_VIEW: p("reports", "read"),
  REPORT_EXPORT: p("reports", "export"),
  PDF_EXPORT: p("pdf", "export"),

  USER_VIEW: p("users", "read"),
  USER_CREATE: p("users", "create"),
  USER_UPDATE: p("users", "update"),
  USER_DELETE: p("users", "delete"),
  USER_RESET_PASSWORD: p("users", "reset_password"),

  ROLE_VIEW: p("roles", "read"),
  ROLE_CREATE: p("roles", "create"),
  ROLE_UPDATE: p("roles", "update"),
  ROLE_DELETE: p("roles", "delete"),
  ROLE_MANAGE: p("roles", "assign_permissions"),

  PERMISSION_VIEW: p("roles", "assign_permissions"),

  SETTING_VIEW: p("settings", "read"),
  SETTING_UPDATE: p("settings", "update"),
} as const;

/** Every permission understood by the system, in module order. */
export const ALL_PERMISSIONS: Permission[] = Array.from(new Set(Object.values(PERMISSIONS))) as Permission[];

export function modulePermissions(module: PermissionModule): Permission[] {
  const config = PERMISSION_MODULES.find((item) => item.id === module);
  return config ? config.actions.map((action) => p(config.id, action)) : [];
}

export const VIEW_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.PRODUCT_VIEW,
  PERMISSIONS.CATEGORY_VIEW,
  PERMISSIONS.INVENTORY_VIEW,
  PERMISSIONS.STOCK_IN_VIEW,
  PERMISSIONS.STOCK_OUT_VIEW,
  PERMISSIONS.ADJUSTMENT_VIEW,
  PERMISSIONS.DAMAGED_PRODUCT_VIEW,
  PERMISSIONS.VERIFICATION_VIEW,
  PERMISSIONS.RESERVATION_VIEW,
  PERMISSIONS.SALES_VIEW,
  PERMISSIONS.CUSTOMER_VIEW,
  PERMISSIONS.DELIVERY_VIEW,
  PERMISSIONS.NOTIFICATION_VIEW,
  PERMISSIONS.ACTIVITY_LOG_VIEW,
  PERMISSIONS.REPORT_VIEW,
  PERMISSIONS.USER_VIEW,
  PERMISSIONS.ROLE_VIEW,
  PERMISSIONS.SETTING_VIEW,
];

/* Role presets ----------------------------------------------------------- */

export const ROLE_PRESETS: Record<string, Permission[]> = {
  "Super Admin": ALL_PERMISSIONS,
  Admin: ALL_PERMISSIONS.filter((permission) => (!permission.startsWith("roles.") || permission === "roles.read") && (!permission.startsWith("users.") || permission === "users.read")),
  Manager: [],
  Storekeeper: [],
};

/* Helpers --------------------------------------------------------------- */

export function parsePermission(permission: string): { module: string; action: string } {
  const dot = permission.indexOf(".");
  return dot >= 0
    ? { module: permission.slice(0, dot), action: permission.slice(dot + 1) }
    : { module: permission, action: "read" };
}

export function getModuleLabel(module: string): string {
  return PERMISSION_MODULES.find((item) => item.id === module)?.label ?? module;
}

export function getPermissionLabel(permission: string): string {
  const { module, action } = parsePermission(permission);
  return `${getModuleLabel(module)} · ${action.replace(/_/g, " ")}`;
}

export function hasPermission(granted: readonly string[] | null | undefined, required: Permission | readonly Permission[]): boolean {
  if (!granted || granted.length === 0) return false;
  if (Array.isArray(required)) {
    return (required as readonly string[]).some((permission) => granted.includes(permission));
  }
  return granted.includes(required as string);
}

export function hasAllPermissions(granted: readonly string[] | null | undefined, required: readonly Permission[]): boolean {
  if (!granted) return false;
  return required.every((permission) => granted.includes(permission));
}

export function isAdminRole(roleName: string | null | undefined): boolean {
  const name = (roleName ?? "").trim().toLowerCase();
  return name === "super admin" || name === "admin";
}

export const PERMISSION_MODULES = [
  { id: "dashboard", label: "Dashboard", actions: ["read"] },
  { id: "products", label: "Products", actions: ["create", "read", "update", "delete"] },
  { id: "categories", label: "Categories", actions: ["create", "read", "update", "delete"] },
  { id: "inventory", label: "Inventory", actions: ["read", "history"] },
  { id: "stock_in", label: "Stock In", actions: ["create", "read", "update", "delete"] },
  { id: "stock_out", label: "Stock Out", actions: ["create", "read", "update", "delete"] },
  { id: "adjustments", label: "Stock Adjustments", actions: ["create", "read", "update", "approve"] },
  { id: "damaged_products", label: "Damaged Products", actions: ["create", "read", "update", "delete"] },
  { id: "stock_verification", label: "Stock Verification", actions: ["create", "read", "update", "complete"] },
  { id: "reservations", label: "Reservations", actions: ["create", "read", "update", "cancel"] },
  { id: "sales", label: "Sales", actions: ["create", "read", "update"] },
  { id: "customers", label: "Customers", actions: ["create", "read", "update", "delete"] },
  { id: "delivery_staff", label: "Delivery Staff", actions: ["create", "read", "update", "delete"] },
  { id: "pod", label: "Proof of Delivery", actions: ["read", "create", "manage"] },
  { id: "deliveries", label: "Deliveries", actions: ["read", "update_status"] },
  { id: "transfers", label: "Transfers", actions: ["read", "confirm_received"] },
  { id: "users", label: "Users", actions: ["create", "read", "update", "delete", "reset_password"] },
  { id: "roles", label: "Roles", actions: ["create", "read", "update", "delete", "assign_permissions"] },
  { id: "reports", label: "Reports", actions: ["read", "export"] },
  { id: "notifications", label: "Notifications", actions: ["read", "manage"] },
  { id: "activity_logs", label: "Activity Logs", actions: ["read"] },
  { id: "settings", label: "Settings", actions: ["read", "update"] },
  { id: "pdf", label: "PDF", actions: ["export"] },
] as const;
