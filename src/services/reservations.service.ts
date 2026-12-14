import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateReservationInput,
  Reservation,
  ReservationDecisionInput,
  ReservationListParams,
} from "@/features/reservations/types/reservation.types";

type Row = Pick<Reservation, "id" | "createdAt" | "updatedAt" | "customerId" | "reservedAt" | "expiresAt" | "note" | "items" | "shortages"> & {
  referenceNumber: string;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  customer: { fullName: string };
};

function mapRow(row: Row): Reservation {
  const first = row.items[0];
  const expired = row.expiresAt && Date.parse(row.expiresAt) <= Date.now();
  return {
    ...row, reference: row.referenceNumber,
    status: row.status === "COMPLETED" ? "fulfilled" : row.status === "CANCELLED" ? "cancelled" : expired ? "expired" : "active",
    fulfilledAt: row.status === "COMPLETED" ? row.updatedAt : null,
    productId: first?.productId ?? "",
    product: first && { id: first.productId, name: first.product.name },
    quantity: first?.quantity ?? 0, unit: first?.product.unit,
    customer: { id: row.customerId, name: row.customer.fullName },
  };
}

const routes = API_ENDPOINTS.RESERVATIONS;
export const reservationsService = {
  async list(params: ReservationListParams = {}): Promise<PaginatedResponse<Reservation>> {
    const { status, from, to, ...rest } = params;
    const page = toPaginated(await apiClient.get<ApiListResponse<Row>>(routes.LIST, {
      params: { ...rest, startDate: from, endDate: to, status: status === "fulfilled" ? "COMPLETED" : status?.toUpperCase() },
    }));
    return { ...page, data: page.data.map(mapRow) };
  },
  async getById(id: ID) {
    return mapRow(unwrap(await apiClient.get<ApiResponse<Row>>(routes.DETAIL(id))));
  },
  async create({ productId, quantity, ...rest }: CreateReservationInput) {
    return mapRow(unwrap(await apiClient.post<ApiResponse<Row>>(routes.LIST, { ...rest, items: [{ productId, quantity }] })));
  },
  async fulfill(id: ID, input?: ReservationDecisionInput) {
    return apiClient.patch(routes.FULFILL(id), input ?? {});
  },
  async cancel(id: ID, input?: ReservationDecisionInput) {
    return apiClient.patch(routes.CANCEL(id), input ?? {});
  },
};
