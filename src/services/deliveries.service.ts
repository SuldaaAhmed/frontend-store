import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID, BaseEntity } from "@/types/common.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateDeliveryStaffInput, Delivery, DeliveryListParams, DeliveryStaff,
  DeliveryStaffListParams, UpdateDeliveryStaffInput, UpdateDeliveryStatusInput,
} from "@/features/deliveries/types/delivery.types";

const deliveryStatuses = {
  ON_DELIVERY: "in_transit",
  DELIVERED: "delivered",
  NOT_DELIVERED: "failed",
} as const;

interface BackendDelivery extends BaseEntity {
  invoiceGroup?: { readyAt: string | null; deliveries: { pod?: { id: string } | null }[] } | null;
  invoiceOfficer?: { fullName: string } | null;
  pod?: { submittedAt: string } | null;
  referenceNumber: string;
  status: keyof typeof deliveryStatuses;
  pickedUpAt: string;
  deliveredAt?: string | null;
  stockOutId: string;
  deliveryStaffId?: string | null;
  deliveryStaff?: { id: string; fullName: string; phone: string } | null;
  stockOut: {
    customer?: { id: string; fullName: string; phone?: string; address?: string } | null;
    cashCustomerName?: string | null;
    cashCustomerPhone?: string | null;
    items: { id: string; productId: string; quantity: number; bonusQuantity?: number; bonusReason?: string | null; product: { name: string; unit: string } }[];
    note?: string | null;
    recordedBy?: { name: string } | null;
  };
}

interface BackendStaff extends BaseEntity {
  fullName: string;
  phone: string;
  status: "ACTIVE" | "INACTIVE";
  activeDeliveries?: number;
  totalDelivered?: number;
  deliveries?: Pick<BackendDelivery, "status">[];
}

function mapDelivery(raw: BackendDelivery): Delivery {
  const { stockOut, deliveryStaff } = raw;
  const customer = stockOut.customer;
  return {
    id: raw.id, createdAt: raw.createdAt, updatedAt: raw.updatedAt,
    invoiceOfficerName: raw.invoiceOfficer?.fullName, podSubmitted: Boolean(raw.pod || raw.invoiceGroup?.deliveries.some(delivery => delivery.pod)), invoiceReady: Boolean(raw.invoiceGroup?.readyAt),
    reference: raw.referenceNumber, stockOutId: raw.stockOutId,
    customerId: customer?.id ?? "",
    customer: {
      id: customer?.id ?? "",
      name: customer?.fullName ?? stockOut.cashCustomerName ?? "Cash customer",
      phone: customer?.phone ?? stockOut.cashCustomerPhone,
    },
    customerAddress: customer?.address,
    deliveryStaffId: raw.deliveryStaffId,
    deliveryStaff: deliveryStaff ? { id: deliveryStaff.id, name: deliveryStaff.fullName, phone: deliveryStaff.phone } : null,
    items: stockOut.items.map((item) => ({
      id: item.id, productId: item.productId, quantity: item.quantity, bonusQuantity: item.bonusQuantity, bonusReason: item.bonusReason,
      productName: item.product.name, unit: item.product.unit, sku: "",
    })),
    totalItems: stockOut.items.length,
    status: deliveryStatuses[raw.status],
    scheduledAt: raw.pickedUpAt, deliveredAt: raw.deliveredAt,
    note: stockOut.note, createdBy: stockOut.recordedBy?.name,
  };
}

function mapStaff(raw: BackendStaff): DeliveryStaff {
  return {
    id: raw.id, name: raw.fullName, phone: raw.phone, createdAt: raw.createdAt, updatedAt: raw.updatedAt,
    status: raw.status === "ACTIVE" ? "active" : "inactive",
    activeDeliveries: raw.activeDeliveries ?? raw.deliveries?.filter(({ status }) => status === "ON_DELIVERY").length ?? 0,
    totalDelivered: raw.totalDelivered ?? raw.deliveries?.filter(({ status }) => status === "DELIVERED").length ?? 0,
  };
}

function toApiStatus(status?: Delivery["status"]) {
  return Object.keys(deliveryStatuses).find((key) => deliveryStatuses[key as keyof typeof deliveryStatuses] === status);
}

export const deliveriesService = {
  async list({ status, from, to, ...params }: DeliveryListParams = {}) {
    const response = toPaginated(await apiClient.get<ApiListResponse<BackendDelivery>>(API_ENDPOINTS.DELIVERIES.LIST, {
      params: { ...params, status: toApiStatus(status), startDate: from, endDate: to },
    }));
    return { ...response, data: response.data.map(mapDelivery) };
  },

  async getById(id: ID) {
    return mapDelivery(unwrap(await apiClient.get<ApiResponse<BackendDelivery>>(API_ENDPOINTS.DELIVERIES.DETAIL(id))));
  },

  async updateStatus(id: ID, input: UpdateDeliveryStatusInput) {
    const status = toApiStatus(input.status);
    if (!status) throw new Error("This delivery status is unavailable.");
    return mapDelivery(unwrap(await apiClient.patch<ApiResponse<BackendDelivery>>(API_ENDPOINTS.DELIVERIES.STATUS(id), { ...input, status })));
  },

  async listStaff({ status, ...params }: DeliveryStaffListParams = {}) {
    const response = toPaginated(await apiClient.get<ApiListResponse<BackendStaff>>(
      API_ENDPOINTS.DELIVERIES.STAFF_LIST, { params: { ...params, status: status?.toUpperCase() } },
    ));
    return { ...response, data: response.data.map(mapStaff) };
  },

  async listAllStaff(): Promise<DeliveryStaff[]> {
    const first = await deliveriesService.listStaff({ limit: 100 });
    const remaining = await Promise.all(
      Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) =>
        deliveriesService.listStaff({ limit: 100, page: index + 2 }),
      ),
    );
    return [...first.data, ...remaining.flatMap((page) => page.data)];
  },

  async getStaff(id: ID) {
    return mapStaff(unwrap(await apiClient.get<ApiResponse<BackendStaff>>(API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id))));
  },

  async createStaff(input: CreateDeliveryStaffInput) {
    return mapStaff(unwrap(await apiClient.post<ApiResponse<BackendStaff>>(
      API_ENDPOINTS.DELIVERIES.STAFF_LIST, { fullName: input.name, phone: input.phone, status: input.status.toUpperCase() },
    )));
  },

  async updateStaff(id: ID, input: UpdateDeliveryStaffInput) {
    return mapStaff(unwrap(await apiClient.patch<ApiResponse<BackendStaff>>(
      API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id), { fullName: input.name, phone: input.phone, status: input.status?.toUpperCase() },
    )));
  },

  async removeStaff(id: ID) {
    await apiClient.delete(API_ENDPOINTS.DELIVERIES.STAFF_DETAIL(id));
  },
};
