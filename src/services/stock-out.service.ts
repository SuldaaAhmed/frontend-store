import { postStock } from "./stock-request";
import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID, BaseEntity } from "@/types/common.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateStockOutInput, StockOutListParams, StockOutRecord, UpdateStockOutInput,
} from "@/features/stock-out/types/stock-out.types";

const stockOutTypes = {
  CUSTOMER: "credit_sale",
  CASH_CUSTOMER: "cash_sale",
  SAMPLE: "sample",
  TRANSFER_OUT: "transfer_out",
} as const;

interface ApiStockOut extends BaseEntity {
  referenceNumber: string;
  transferReason?: string | null;
  phone?: string | null;
  recipientPosition?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  vehicleRegistration?: string | null;
  vehicleType?: string | null;
  transferStatus?: string | null;
  sourceWarehouse?: { name: string } | null;
  destinationWarehouse?: { name: string } | null;
  contactPerson?: string | null;
  type: keyof typeof stockOutTypes;
  status: "COMPLETED" | "PARTIALLY_COMPLETED";
  date: string;
  note?: string | null;
  invoiceNumber?: string | null;
  sales?: { id: string; name: string } | null;
  customerId?: string | null;
  customer?: { id: string; fullName: string } | null;
  cashCustomerName?: string | null;
  sampleGivenTo?: string | null;
  sampleTakenBy?: string | null;
  samplePurpose?: string | null;
  destinationStoreName?: string | null;
  recordedBy?: { name: string } | null;
  delivery?: { id: string; deliveryStaff?: { id: string; fullName: string } | null } | null;
  items?: { id: string; itemCorrection?: { id: string; postedAt: string } | null; productId: string; quantity: number; bonusQuantity?: number; bonusReason?: string | null; note?: string | null; product?: { id: string; name: string; unit: StockOutRecord["unit"] } }[];
}

function mapStockOut(raw: ApiStockOut): StockOutRecord {
  const items = raw.items ?? [];
  const first = items[0];
  const staff = raw.delivery?.deliveryStaff;
  return {
    id: raw.id,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    reference: raw.referenceNumber,
    transferReason: raw.transferReason,
    phone: raw.phone,
    recipientPosition: raw.recipientPosition,
    driverName: raw.driverName,
    driverPhone: raw.driverPhone,
    vehicleRegistration: raw.vehicleRegistration,
    vehicleType: raw.vehicleType,
    transferStatus: raw.transferStatus,
    sourceWarehouse: raw.sourceWarehouse,
    destinationWarehouse: raw.destinationWarehouse,
    type: stockOutTypes[raw.type],
    status: raw.status === "PARTIALLY_COMPLETED" ? "partially_completed" : "completed",
    issuedAt: raw.date,
    productId: first?.productId ?? "",
    product: first?.product,
    unit: items.length === 1 ? first?.product?.unit : undefined,
    quantity: items.reduce((total, item) => total + item.quantity, 0),
    items,
    invoiceNumber: raw.invoiceNumber,
    sales: raw.sales,
    customerId: raw.customerId,
    customer: raw.customer ? { id: raw.customer.id, name: raw.customer.fullName } : null,
    customerName: raw.cashCustomerName ?? raw.sampleGivenTo ?? raw.contactPerson,
    sampleTakenBy: raw.sampleTakenBy ?? undefined,
    samplePurpose: raw.samplePurpose ?? undefined,
    destination: raw.destinationStoreName,
    deliveryId: raw.delivery?.id,
    deliveryStaffId: staff?.id,
    deliveryStaff: staff ? { id: staff.id, name: staff.fullName } : null,
    note: raw.note,
    createdBy: raw.recordedBy?.name,
  };
}

export const stockOutService = {
  async list({ type, status, from, to, ...params }: StockOutListParams = {}) {
    const apiType = type === "delivery" ? "CUSTOMER" : Object.keys(stockOutTypes)
      .find((key) => stockOutTypes[key as keyof typeof stockOutTypes] === type);
    const response = toPaginated(await apiClient.get<ApiListResponse<ApiStockOut>>(API_ENDPOINTS.STOCK_OUT.LIST, {
      params: { ...params, type: apiType, status: status?.toUpperCase(), startDate: from, endDate: to },
    }));
    return { ...response, data: response.data.map(mapStockOut) };
  },

  async getById(id: ID) {
    return mapStockOut(unwrap(await apiClient.get<ApiResponse<ApiStockOut>>(API_ENDPOINTS.STOCK_OUT.DETAIL(id))));
  },

  async create(input: CreateStockOutInput) {
    const { type, note, productId, quantity, issuedAt: date, deliveryStaffId } = input;
    const product = { productId, quantity, date, note };
    const order = input.items && (input.items.length > 1 || input.items.some(item => item.bonusQuantity)) ? { items: input.items, date, note } : product;
    let path: string;
    let body: object;
    switch (type) {
      case "credit_sale":
      case "delivery":
        path = "customer";
        body = { ...order, salesId: input.salesId, invoiceNumber: input.invoiceNumber || undefined, invoiceOfficerId: input.invoiceOfficerId, customerId: input.customerId, deliveryStaffId };
        break;
      case "cash_sale":
        path = "cash-customer";
        body = { ...order, salesId: input.salesId, invoiceNumber: input.invoiceNumber || undefined, invoiceOfficerId: input.invoiceOfficerId, cashCustomerName: input.customerName, deliveryStaffId };
        break;
      case "sample":
        path = "sample";
        body = { ...product, sampleGivenTo: input.customerName, sampleTakenBy: input.sampleTakenBy, samplePurpose: input.samplePurpose };
        break;
      case "transfer_out":
        throw new Error("Use the Transfer Out dispatch form.");
    }

    return unwrap(await postStock<{ id: ID }>(`${API_ENDPOINTS.STOCK_OUT.LIST}/${path}`, body));
  },

  async update(id: ID, input: UpdateStockOutInput) {
    const body = {
      note: input.note || null,
      ...(input.type === "cash_sale" && { cashCustomerName: input.customerName }),
      ...(input.type === "sample" && {
        sampleGivenTo: input.customerName, sampleTakenBy: input.sampleTakenBy, samplePurpose: input.samplePurpose,
      }),
    };
    return unwrap(await apiClient.patch<ApiResponse<{ id: ID }>>(API_ENDPOINTS.STOCK_OUT.DETAIL(id), body));
  },

  async remove(id: ID) {
    await apiClient.delete(API_ENDPOINTS.STOCK_OUT.DETAIL(id));
  },
};
