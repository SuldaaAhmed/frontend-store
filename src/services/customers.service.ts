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

interface BackendCustomer {
  id: string;
  fullName: string;
  customerType: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  status: string;
  notes?: string | null;
  stockOutRecordsCount?: number;
  createdAt: string;
  updatedAt: string;
  registrationDate?: string;
}

function mapCustomer(raw: BackendCustomer): Customer {
  return {
    id: raw.id,
    name: raw.fullName ?? "",
    type: raw.customerType?.toLowerCase() === "business"
      ? "business"
      : "individual",
    email: raw.email ?? null,
    phone: raw.phone ?? null,
    address: raw.address ?? null,
    city: raw.city ?? null,
    status: raw.status.toLowerCase() as Customer["status"],
    notes: raw.notes ?? null,
    totalOrders: Number(raw.stockOutRecordsCount ?? 0),
    outstandingBalance: null,
    lastOrderAt: null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function mapCustomerInput(
  input: CreateCustomerInput | UpdateCustomerInput,
) {
  const {
    name,
    type,
    status,
    country: _country,
    ...rest
  } = input;

  return {
    ...rest,
    ...(name !== undefined && { fullName: name }),
    ...(type !== undefined && { customerType: type.toUpperCase() }),
    ...(status !== undefined && { status: status.toUpperCase() }),
  };
}

function mapCustomerParams(params?: CustomerListParams) {
  if (!params) return undefined;

  const { type, status, ...rest } = params;

  return {
    ...rest,
    ...(type && { customerType: type.toUpperCase() }),
    ...(status && { status: status.toUpperCase() }),
  };
}

export const customersService = {
  async list(params?: CustomerListParams): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get<ApiListResponse<BackendCustomer>>(
      API_ENDPOINTS.CUSTOMERS.LIST,
      { params: mapCustomerParams(params) },
    );

    return toPaginated({
      ...response,
      data: response.data.map(mapCustomer),
    });
  },

  async listAll(): Promise<Customer[]> {
    const first = await customersService.list({ limit: 100 });
    const remaining = await Promise.all(
      Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) =>
        customersService.list({ limit: 100, page: index + 2 }),
      ),
    );
    return [...first.data, ...remaining.flatMap((page) => page.data)];
  },

  async getById(id: ID): Promise<Customer> {
    const raw = unwrap(
      await apiClient.get<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.DETAIL(id),
      ),
    );

    return mapCustomer(raw);
  },

  async create(input: CreateCustomerInput): Promise<Customer> {
    const raw = unwrap(
      await apiClient.post<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.LIST,
        mapCustomerInput(input),
      ),
    );

    return mapCustomer(raw);
  },

  async update(id: ID, input: UpdateCustomerInput): Promise<Customer> {
    const raw = unwrap(
      await apiClient.patch<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.DETAIL(id),
        mapCustomerInput(input),
      ),
    );

    return mapCustomer(raw);
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.CUSTOMERS.DETAIL(id));
  },

  async history(
    id: ID,
    params?: CustomerHistoryParams,
  ): Promise<PaginatedResponse<CustomerHistoryEntry>> {
    const response = await apiClient.get<ApiListResponse<CustomerHistoryEntry>>(
      API_ENDPOINTS.CUSTOMERS.HISTORY(id),
      { params },
    );

    return toPaginated(response);
  },
};