/**
 * Permission model: every permission is `<module>:<action>`.
 * The same strings are used by the backend (role → permissions) and the
 * frontend (navigation filtering, guards, action visibility).
 */

export interface PermissionModuleConfig {
  id: string;
  label: string;
  description?: string;
  actions: readonly string[];
}

export const PERMISSION_MODULES = [
  { id: "dashboard", label: "Dashboard", description: "Overview widgets and KPIs", actions: ["view"] },
  { id: "product", label: "Products", description: "Product catalogue", actions: ["view", "create", "update", "delete"] },
  { id: "category", label: "Categories", description: "Product categories", actions: ["view", "create", "update", "delete"] },
  { id: "customer", label: "Customers", description: "Customer directory", actions: ["view", "create", "update", "delete"] },
  { id: "inventory", label: "Inventory", description: "Stock levels and movements", actions: ["view", "update"] },
  { id: "stock_in", label: "Stock In", description: "Goods received", actions: ["view", "create", "update", "delete"] },
  { id: "stock_out", label: "Stock Out", description: "Goods issued", actions: ["view", "create", "update", "delete"] },
  { id: "delivery", label: "Deliveries", description: "Deliveries and delivery staff", actions: ["view", "create", "update", "delete", "manage"] },
  { id: "verification", label: "Verification", description: "Verify stock operations", actions: ["view", "create", "approve", "reject"] },
  { id: "reservation", label: "Reservations", description: "Reserve stock for customers", actions: ["view", "create", "approve", "reject", "fulfill", "cancel"] },
  { id: "adjustment", label: "Adjustments", description: "Stock corrections", actions: ["view", "create", "approve", "reject"] },
  { id: "damaged_product", label: "Damaged Products", description: "Damage & write-offs", actions: ["view", "create", "approve", "reject"] },
  { id: "notification", label: "Notifications", description: "Alerts and inbox", actions: ["view", "manage"] },
  { id: "activity_log", label: "Activity Logs", description: "Audit trail", actions: ["view"] },
  { id: "report", label: "Reports", description: "Operational reports", actions: ["view", "export"] },
  { id: "user", label: "Users", description: "Staff accounts", actions: ["view", "create", "update", "delete"] },
  { id: "role", label: "Roles", description: "Roles and role permissions", actions: ["view", "create", "update", "delete", "manage"] },
  { id: "permission", label: "Permissions", description: "Permission catalogue", actions: ["view"] },
  { id: "setting", label: "Settings", description: "Store and system settings", actions: ["view", "update"] },
] as const satisfies readonly PermissionModuleConfig[];

export type PermissionModule = (typeof PERMISSION_MODULES)[number]["id"];
export type PermissionAction = (typeof PERMISSION_MODULES)[number]["actions"][number];
export type Permission = `${PermissionModule}:${PermissionAction}`;

/** Convenience accessor: `PERMISSIONS.PRODUCT_VIEW` === "product:view". */
function p(module: PermissionModule, action: PermissionAction): Permission {
  return `${module}:${action}` as Permission;
}

export const PERMISSIONS = {
  DASHBOARD_VIEW: p("dashboard", "view"),

  PRODUCT_VIEW: p("product", "view"),
  PRODUCT_CREATE: p("product", "create"),
  PRODUCT_UPDATE: p("product", "update"),
  PRODUCT_DELETE: p("product", "delete"),

  CATEGORY_VIEW: p("category", "view"),
  CATEGORY_CREATE: p("category", "create"),
  CATEGORY_UPDATE: p("category", "update"),
  CATEGORY_DELETE: p("category", "delete"),

  CUSTOMER_VIEW: p("customer", "view"),
  CUSTOMER_CREATE: p("customer", "create"),
  CUSTOMER_UPDATE: p("customer", "update"),
  CUSTOMER_DELETE: p("customer", "delete"),

  INVENTORY_VIEW: p("inventory", "view"),
  INVENTORY_UPDATE: p("inventory", "update"),

  STOCK_IN_VIEW: p("stock_in", "view"),
  STOCK_IN_CREATE: p("stock_in", "create"),
  STOCK_IN_UPDATE: p("stock_in", "update"),
  STOCK_IN_DELETE: p("stock_in", "delete"),

  STOCK_OUT_VIEW: p("stock_out", "view"),
  STOCK_OUT_CREATE: p("stock_out", "create"),
  STOCK_OUT_UPDATE: p("stock_out", "update"),
  STOCK_OUT_DELETE: p("stock_out", "delete"),

  DELIVERY_VIEW: p("delivery", "view"),
  DELIVERY_CREATE: p("delivery", "create"),
  DELIVERY_UPDATE: p("delivery", "update"),
  DELIVERY_DELETE: p("delivery", "delete"),
  DELIVERY_MANAGE: p("delivery", "manage"),

  VERIFICATION_VIEW: p("verification", "view"),
  VERIFICATION_CREATE: p("verification", "create"),
  VERIFICATION_APPROVE: p("verification", "approve"),
  VERIFICATION_REJECT: p("verification", "reject"),

  RESERVATION_VIEW: p("reservation", "view"),
  RESERVATION_CREATE: p("reservation", "create"),
  RESERVATION_APPROVE: p("reservation", "approve"),
  RESERVATION_REJECT: p("reservation", "reject"),
  RESERVATION_FULFILL: p("reservation", "fulfill"),
  RESERVATION_CANCEL: p("reservation", "cancel"),

  ADJUSTMENT_VIEW: p("adjustment", "view"),
  ADJUSTMENT_CREATE: p("adjustment", "create"),
  ADJUSTMENT_APPROVE: p("adjustment", "approve"),
  ADJUSTMENT_REJECT: p("adjustment", "reject"),

  DAMAGED_PRODUCT_VIEW: p("damaged_product", "view"),
  DAMAGED_PRODUCT_CREATE: p("damaged_product", "create"),
  DAMAGED_PRODUCT_APPROVE: p("damaged_product", "approve"),
  DAMAGED_PRODUCT_REJECT: p("damaged_product", "reject"),

  NOTIFICATION_VIEW: p("notification", "view"),
  NOTIFICATION_MANAGE: p("notification", "manage"),

  ACTIVITY_LOG_VIEW: p("activity_log", "view"),

  REPORT_VIEW: p("report", "view"),
  REPORT_EXPORT: p("report", "export"),

  USER_VIEW: p("user", "view"),
  USER_CREATE: p("user", "create"),
  USER_UPDATE: p("user", "update"),
  USER_DELETE: p("user", "delete"),

  ROLE_VIEW: p("role", "view"),
  ROLE_CREATE: p("role", "create"),
  ROLE_UPDATE: p("role", "update"),
  ROLE_DELETE: p("role", "delete"),
  ROLE_MANAGE: p("role", "manage"),

  PERMISSION_VIEW: p("permission", "view"),

  SETTING_VIEW: p("setting", "view"),
  SETTING_UPDATE: p("setting", "update"),
} as const;

/** Every permission understood by the system, in module order. */
export const ALL_PERMISSIONS: Permission[] = PERMISSION_MODULES.flatMap((m) =>
  m.actions.map((a) => p(m.id, a)),
);

export function modulePermissions(module: PermissionModule): Permission[] {
  const config = PERMISSION_MODULES.find((m) => m.id === module);
  if (!config) return [];
  return config.actions.map((a) => p(config.id, a));
}

export const VIEW_PERMISSIONS: Permission[] = PERMISSION_MODULES.map((m) => p(m.id, "view"));

/* Role presets ----------------------------------------------------------- */

export const ROLE_PRESETS: Record<string, Permission[]> = {
  Administrator: ALL_PERMISSIONS,
  Manager: [
    PERMISSIONS.DASHBOARD_VIEW,
    ...modulePermissions("product"),
    ...modulePermissions("category"),
    ...modulePermissions("customer"),
    ...modulePermissions("inventory"),
    ...modulePermissions("stock_in"),
    ...modulePermissions("stock_out"),
    ...modulePermissions("delivery"),
    ...modulePermissions("verification"),
    ...modulePermissions("reservation"),
    ...modulePermissions("adjustment"),
    ...modulePermissions("damaged_product"),
    ...modulePermissions("notification"),
    PERMISSIONS.ACTIVITY_LOG_VIEW,
    ...modulePermissions("report"),
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.ROLE_VIEW,
    PERMISSIONS.SETTING_VIEW,
    PERMISSIONS.SETTING_UPDATE,
  ],
  "Inventory Clerk": [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCT_VIEW,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.CATEGORY_VIEW,
    PERMISSIONS.CUSTOMER_VIEW,
    ...modulePermissions("inventory"),
    ...modulePermissions("stock_in"),
    ...modulePermissions("stock_out"),
    PERMISSIONS.DELIVERY_VIEW,
    PERMISSIONS.VERIFICATION_VIEW,
    PERMISSIONS.RESERVATION_VIEW,
    PERMISSIONS.ADJUSTMENT_VIEW,
    PERMISSIONS.ADJUSTMENT_CREATE,
    PERMISSIONS.DAMAGED_PRODUCT_VIEW,
    PERMISSIONS.DAMAGED_PRODUCT_CREATE,
    ...modulePermissions("notification"),
  ],
  "Delivery Staff": [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCT_VIEW,
    PERMISSIONS.CUSTOMER_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.STOCK_OUT_VIEW,
    PERMISSIONS.STOCK_OUT_CREATE,
    PERMISSIONS.DELIVERY_VIEW,
    PERMISSIONS.DELIVERY_UPDATE,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.RESERVATION_VIEW,
    PERMISSIONS.NOTIFICATION_VIEW,
  ],
  Accountant: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCT_VIEW,
    PERMISSIONS.CUSTOMER_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.STOCK_IN_VIEW,
    PERMISSIONS.STOCK_OUT_VIEW,
    PERMISSIONS.DELIVERY_VIEW,
    ...modulePermissions("verification"),
    PERMISSIONS.RESERVATION_VIEW,
    ...modulePermissions("adjustment"),
    PERMISSIONS.DAMAGED_PRODUCT_VIEW,
    ...modulePermissions("notification"),
    ...modulePermissions("report"),
  ],
  Viewer: VIEW_PERMISSIONS,
};

/* Helpers --------------------------------------------------------------- */

export function parsePermission(permission: string): { module: string; action: string } {
  const [module, action = "view"] = permission.split(":");
  return { module: module ?? permission, action };
}

export function getModuleLabel(module: string): string {
  return PERMISSION_MODULES.find((m) => m.id === module)?.label ?? module;
}

export function getPermissionLabel(permission: string): string {
  const { module, action } = parsePermission(permission);
  return `${getModuleLabel(module)} · ${action.replace(/_/g, " ")}`;
}

type UnknownArray = readonly unknown[];

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value);
}

/** True when `granted` includes at least one of `required`. */
export function hasPermission(
  granted: readonly string[] | null | undefined,
  required: string | readonly string[],
): boolean {
  if (!granted || granted.length === 0) return false;
  if (isStringArray(required)) {
    return required.length === 0 ? true : required.some((r) => granted.includes(r));
  }
  return granted.includes(required as string);
}

/** True when `granted` includes every one of `required`. */
export function hasAllPermissions(
  granted: readonly string[] | null | undefined,
  required: readonly string[] | UnknownArray,
): boolean {
  if (!granted) return false;
  return (required as readonly string[]).every((r) => granted.includes(r));
}

export function isAdminRole(roleName: string | null | undefined): boolean {
  return (roleName ?? "").toLowerCase() === "administrator";
}
