import type { ID } from "@/types/common.types";

const id = (value: ID | string | number) => encodeURIComponent(String(value));

/**
 * Central registry of backend endpoints. Services must reference these
 * instead of hard-coding URLs so the API surface stays discoverable.
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    PROFILE: "/auth/profile",
    PASSWORD: "/auth/password",
  },
  DASHBOARD: {
    SUMMARY: "/dashboard/summary",
    INVENTORY_SUMMARY: "/dashboard/inventory-summary",
    LOW_STOCK: "/dashboard/low-stock",
    OUT_OF_STOCK: "/dashboard/out-of-stock",
    RECENT_ACTIVITIES: "/dashboard/recent-activities",
  },
  CATEGORIES: {
    LIST: "/categories",
    DETAIL: (categoryId: ID) => `/categories/${id(categoryId)}`,
  },
  PRODUCTS: {
    LIST: "/products",
    DETAIL: (productId: ID) => `/products/${id(productId)}`,
    HISTORY: (productId: ID) => `/products/${id(productId)}/history`,
  },
  CUSTOMERS: {
    LIST: "/customers",
    DETAIL: (customerId: ID) => `/customers/${id(customerId)}`,
    HISTORY: (customerId: ID) => `/customers/${id(customerId)}/history`,
  },
  USERS: {
    LIST: "/users",
    DETAIL: (userId: ID) => `/users/${id(userId)}`,
    STATUS: (userId: ID) => `/users/${id(userId)}/status`,
  },
  ROLES: {
    LIST: "/roles",
    DETAIL: (roleId: ID) => `/roles/${id(roleId)}`,
    PERMISSIONS: (roleId: ID) => `/roles/${id(roleId)}/permissions`,
  },
  PERMISSIONS: {
    LIST: "/permissions",
  },
  INVENTORY: {
    LIST: "/inventory",
    DETAIL: (productId: ID) => `/inventory/${id(productId)}`,
    HISTORY: "/inventory/history",
    LOW_STOCK: "/inventory/low-stock",
    OUT_OF_STOCK: "/inventory/out-of-stock",
  },
  STOCK_IN: {
    LIST: "/stock-in",
    DETAIL: (recordId: ID) => `/stock-in/${id(recordId)}`,
  },
  STOCK_OUT: {
    LIST: "/stock-out",
    DETAIL: (recordId: ID) => `/stock-out/${id(recordId)}`,
  },
  DELIVERIES: {
    LIST: "/deliveries",
    DETAIL: (deliveryId: ID) => `/deliveries/${id(deliveryId)}`,
    STATUS: (deliveryId: ID) => `/deliveries/${id(deliveryId)}/status`,
    STAFF_LIST: "/deliveries/delivery-staff",
    STAFF_DETAIL: (staffId: ID) => `/deliveries/delivery-staff/${id(staffId)}`,
  },
  VERIFICATION: {
    LIST: "/verification",
    DETAIL: (recordId: ID) => `/verification/${id(recordId)}`,
    APPROVE: (recordId: ID) => `/verification/${id(recordId)}/approve`,
    REJECT: (recordId: ID) => `/verification/${id(recordId)}/reject`,
  },
  RESERVATIONS: {
    LIST: "/reservations",
    DETAIL: (reservationId: ID) => `/reservations/${id(reservationId)}`,
    APPROVE: (reservationId: ID) => `/reservations/${id(reservationId)}/approve`,
    REJECT: (reservationId: ID) => `/reservations/${id(reservationId)}/reject`,
    FULFILL: (reservationId: ID) => `/reservations/${id(reservationId)}/fulfill`,
    CANCEL: (reservationId: ID) => `/reservations/${id(reservationId)}/cancel`,
  },
  ADJUSTMENTS: {
    LIST: "/adjustments",
    DETAIL: (adjustmentId: ID) => `/adjustments/${id(adjustmentId)}`,
    APPROVE: (adjustmentId: ID) => `/adjustments/${id(adjustmentId)}/approve`,
    REJECT: (adjustmentId: ID) => `/adjustments/${id(adjustmentId)}/reject`,
  },
  DAMAGED_PRODUCTS: {
    LIST: "/damaged-products",
    DETAIL: (recordId: ID) => `/damaged-products/${id(recordId)}`,
    APPROVE: (recordId: ID) => `/damaged-products/${id(recordId)}/approve`,
    REJECT: (recordId: ID) => `/damaged-products/${id(recordId)}/reject`,
    DISPOSE: (recordId: ID) => `/damaged-products/${id(recordId)}/dispose`,
  },
  NOTIFICATIONS: {
    LIST: "/notifications",
    UNREAD_COUNT: "/notifications/unread-count",
    READ: (notificationId: ID) => `/notifications/${id(notificationId)}/read`,
    READ_ALL: "/notifications/read-all",
  },
  ACTIVITY_LOGS: {
    LIST: "/activity-logs",
  },
  REPORTS: {
    GENERATE: (type: string) => `/reports/${id(type)}`,
  },
  SETTINGS: {
    STORE: "/settings/store",
    PROFILE: "/settings/profile",
    NOTIFICATIONS: "/settings/notifications",
  },
} as const;
