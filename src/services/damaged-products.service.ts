import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateDamagedProductInput,
  DamagedProduct,
  DamagedProductListParams,
  UpdateDamagedProductInput,
} from "@/features/damaged-products/types/damaged-product.types";

type DamageResponse = DamagedProduct & {
  referenceNumber?: string;
  reason: string;
  product?: { id: string; name: string; unit: string };
  recordedBy?: DamagedProduct["reportedBy"];
};

function mapDamage(record: DamageResponse): DamagedProduct {
  return {
    ...record,
    cause: record.reason as DamagedProduct["cause"],
    unit: record.product?.unit,
    reference: record.referenceNumber ?? record.reference,
    reportedBy: record.recordedBy ?? record.reportedBy,
    location: record.warehouse?.name ?? record.location,
  };
}

export const damagedProductsService = {
  async list(params?: DamagedProductListParams): Promise<PaginatedResponse<DamagedProduct>> {
    const { from, to, ...filters } = params ?? {};
    const response = await apiClient.get<ApiListResponse<DamageResponse>>(
      API_ENDPOINTS.DAMAGED_PRODUCTS.LIST,
      { params: { ...filters, startDate: from, endDate: to } },
    );
    const page = toPaginated(response);
    return { ...page, data: page.data.map(mapDamage) };
  },

  async getById(id: ID): Promise<DamagedProduct> {
    return mapDamage(unwrap(await apiClient.get<ApiResponse<DamageResponse>>(API_ENDPOINTS.DAMAGED_PRODUCTS.DETAIL(id))));
  },

  async create({ productId, quantity, cause, note }: CreateDamagedProductInput) {
    return mapDamage(unwrap(await apiClient.post<ApiResponse<DamageResponse>>(
      API_ENDPOINTS.DAMAGED_PRODUCTS.LIST, { productId, quantity, reason: cause, note },
    )));
  },

  async update(id: ID, { quantity, note, updatedAt }: UpdateDamagedProductInput) {
    return mapDamage(unwrap(await apiClient.patch<ApiResponse<DamageResponse>>(
      API_ENDPOINTS.DAMAGED_PRODUCTS.DETAIL(id), { quantity, note, updatedAt },
    )));
  },
};
