import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  Adjustment,
  AdjustmentListParams,
  CreateAdjustmentInput,
  UpdateAdjustmentInput,
} from "@/features/adjustments/types/adjustment.types";

type Row = Pick<Adjustment, "id" | "updatedAt" | "createdAt" | "reason" | "note" | "items"> & {
  referenceNumber: string;
  direction: "INCREASE" | "DECREASE";
  status: "DRAFT" | "APPROVED" | "CANCELLED";
  createdBy?: Adjustment["requestedBy"];
  approvedBy?: Adjustment["reviewedBy"];
  approvedAt?: string | null;
};

function mapRow(row: Row): Adjustment {
  const first = row.items[0];
  return {
    ...row, reference: row.referenceNumber,
    status: ({ DRAFT: "draft", APPROVED: "approved", CANCELLED: "cancelled" } as const)[row.status],
    type: row.direction === "INCREASE" ? "increase" : "decrease",
    productId: first.productId, product: { id: first.productId, name: first.product.name },
    unit: first.product.unit, quantity: first.quantity,
    requestedBy: row.createdBy, reviewedBy: row.approvedBy, reviewedAt: row.approvedAt,
  };
}

const routes = API_ENDPOINTS.ADJUSTMENTS;
export const adjustmentsService = {
  async list({ type, status, from, to, ...rest }: AdjustmentListParams = {}): Promise<PaginatedResponse<Adjustment>> {
    const page = toPaginated(await apiClient.get<ApiListResponse<Row>>(routes.LIST, {
      params: { ...rest, direction: type?.toUpperCase(), status: status?.toUpperCase(), startDate: from, endDate: to },
    }));
    return { ...page, data: page.data.map(mapRow) };
  },
  async getById(id: ID) {
    return mapRow(unwrap(await apiClient.get<ApiResponse<Row>>(routes.DETAIL(id))));
  },
  async create({ productId, quantity, type, reason, note }: CreateAdjustmentInput) {
    return mapRow(unwrap(await apiClient.post<ApiResponse<Row>>(routes.LIST, {
      direction: type.toUpperCase(), items: [{ productId, quantity }], reason, note,
    })));
  },
  async update(id: ID, input: UpdateAdjustmentInput) {
    return mapRow(unwrap(await apiClient.patch<ApiResponse<Row>>(routes.DETAIL(id), input)));
  },
  async approve(id: ID, updatedAt: string) {
    return apiClient.patch(routes.APPROVE(id), {}, { headers: { "If-Match": JSON.stringify(updatedAt) } });
  },
  async cancel(id: ID, updatedAt: string) {
    return apiClient.patch(routes.DETAIL(id), { status: "CANCELLED", updatedAt });
  },
};
