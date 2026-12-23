import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateVerificationInput,
  UpdateVerificationInput,
  Verification,
  VerificationListParams,
} from "@/features/verification/types/verification.types";

type Count = Pick<Verification, "id" | "createdAt" | "updatedAt" | "note" | "approvedBy" | "approvedAt"> & {
  referenceNumber: string;
  status: "DRAFT" | "REVIEWED" | "APPROVED" | "CANCELLED";
  createdBy: Verification["requestedBy"];
  reviewedBy?: Verification["verifiedBy"];
  reviewedAt?: string | null;
  items: { id: string; productId:string; product: { name: string; unit: string }; systemQuantity: number; physicalQuantity: number; note?: string }[];
};

function mapCount(row: Count): Verification {
  return {
    ...row, type: "physical_count", reference: row.referenceNumber,
    status: ({ DRAFT: "draft", REVIEWED: "reviewed", APPROVED: "approved", CANCELLED: "cancelled" } as const)[row.status],
    requestedBy: row.createdBy, verifiedBy: row.reviewedBy, verifiedAt: row.reviewedAt,
    items: row.items.map(i => ({ id: i.id, productId:i.productId, productName: i.product.name + " (" + i.product.unit + ")",
      expectedQuantity: i.systemQuantity, receivedQuantity: i.physicalQuantity, note: i.note })),
    totalExpected: row.items.reduce((n, i) => n + i.systemQuantity, 0),
    totalVerified: row.items.reduce((n, i) => n + i.physicalQuantity, 0),
  };
}

const routes = API_ENDPOINTS.VERIFICATION;
export const verificationService = {
  async list({ from, to, status, ...params }: VerificationListParams = {}): Promise<PaginatedResponse<Verification>> {
    const page = toPaginated(await apiClient.get<ApiListResponse<Count>>(routes.LIST, {
      params: { ...params, startDate: from, endDate: to, status: status?.toUpperCase() },
    }));
    return { ...page, data: page.data.map(mapCount) };
  },
  async getById(id: ID) {
    return mapCount(unwrap(await apiClient.get<ApiResponse<Count>>(routes.DETAIL(id))));
  },
  async create(input: CreateVerificationInput) {
    return mapCount(unwrap(await apiClient.post<ApiResponse<Count>>(routes.LIST, input)));
  },
  async update(id: ID, input: UpdateVerificationInput) {
    return mapCount(unwrap(await apiClient.patch<ApiResponse<Count>>(routes.DETAIL(id), input)));
  },
  async review(id: ID) {
    return apiClient.patch(routes.REVIEW(id), {});
  },
  async approve(id: ID) {
    return apiClient.patch(routes.APPROVE(id), {});
  },
};
