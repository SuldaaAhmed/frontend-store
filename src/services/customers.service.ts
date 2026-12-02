import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateCustomerInput,
  Customer,
  CustomerHistoryEntry,
  CustomerHistoryParams,
  CustomerListParams,
  UpdateCustomerInput,
} from "@/features/customers/types/customer.types";

export const customersService = {
  async list(params?: CustomerListParams): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get<ApiListResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.LIST, { params });
    return toPaginated(response);
  },

  async listAll(): Promise<Customer[]> {
    const response = await apiClient.get<ApiListResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.LIST, {
      params: { limit: 100, sortBy: "name", sortOrder: "asc" },
    });
    return response.data;
  },

  async getById(id: ID): Promise<Customer> {
    return unwrap(await apiClient.get<ApiResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.DETAIL(id)));
  },

  async create(input: CreateCustomerInput): Promise<Customer> {
    return unwrap(await apiClient.post<ApiResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.LIST, input));
  },

  async update(id: ID, input: UpdateCustomerInput): Promise<Customer> {
    return unwrap(
      await apiClient.patch<ApiResponse<Customer>>(API_ENDPOINTS.CUSTOMERS.DETAIL(id), input),
    );
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.CUSTOMERS.DETAIL(id));
  },

  async history(id: ID, params?: CustomerHistoryParams): Promise<PaginatedResponse<CustomerHistoryEntry>> {
    const response = await apiClient.get<ApiListResponse<CustomerHistoryEntry>>(
      API_ENDPOINTS.CUSTOMERS.HISTORY(id),
      { params },
    );
    return toPaginated(response);
  },
};
