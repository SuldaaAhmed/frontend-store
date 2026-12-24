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
  CustomerQuantityParams,
  CustomerQuantitySummary,
  UpdateCustomerInput,
} from "@/features/customers/types/customer.types";

/* -------------------------------------------------------------------------- */
/* Backend customer types                                                     */
/* -------------------------------------------------------------------------- */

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
  stockInRecordsCount?: number;

  // Latest customer stock-out order
  lastOrderAt?: string | null;

  // Used by backend customer responses
  stockOuts?: {
    date: string;
  }[];

  createdAt: string;
  updatedAt: string;
  registrationDate?: string;
}

/* -------------------------------------------------------------------------- */
/* Customer history backend response                                         */
/* -------------------------------------------------------------------------- */

interface BackendCustomerHistoryItem {
  id: string;
  activityType: "STOCK_IN" | "STOCK_OUT" | "RESERVATION";
  status: string;
  delivery?: {
    referenceNumber: string;
    status: string;
    deliveredAt?: string | null;
  } | null;
  referenceNumber: string;
  stockType: string;
  date: string;
  note?: string | null;
  createdAt: string;
  totalItems: number;
  totalQuantity: number;
  items: {
    id: string;
    productId: string;
    productName: string;
    unit: string;
    quantity: number;
    expectedQuantity?: number;
    note?: string | null;
  }[];
}

interface BackendCustomerHistoryResponse {
  success: boolean;
  message: string;
  data: {
    customer: unknown;
    summary: CustomerQuantitySummary;
    history: BackendCustomerHistoryItem[];
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/* -------------------------------------------------------------------------- */
/* Customer mapper                                                            */
/* -------------------------------------------------------------------------- */

function mapCustomer(raw: BackendCustomer): Customer {
  return {
    id: raw.id,
    name: raw.fullName ?? "",
    type:
      raw.customerType?.toLowerCase() === "business"
        ? "business"
        : "individual",
    email: raw.email ?? null,
    phone: raw.phone ?? null,
    address: raw.address ?? null,
    city: raw.city ?? null,
    status: raw.status.toLowerCase() as Customer["status"],
    notes: raw.notes ?? null,
    totalOrders: Number(raw.stockOutRecordsCount ?? 0),
    totalDelivered: Number(raw.stockInRecordsCount ?? 0),
    outstandingBalance: null,

    // Prefer the explicit API field, then the relation fallback
    lastOrderAt:
      raw.lastOrderAt ??
      raw.stockOuts?.[0]?.date ??
      null,

    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

/* -------------------------------------------------------------------------- */
/* Customer history mapper                                                    */
/* -------------------------------------------------------------------------- */

function mapCustomerHistory(
  record: BackendCustomerHistoryItem,
): CustomerHistoryEntry {
  const isStockOut = record.activityType === "STOCK_OUT";

  const productDescription = record.items
    .map(
      (item) =>
        `${item.productName} (${item.quantity} ${item.unit})`,
    )
    .join(", ");

  return {
    id: record.id,
    type:
      record.activityType === "RESERVATION"
        ? "reservation"
        : isStockOut
          ? "stock_out"
          : "stock_in",
    reference: record.referenceNumber,
    description: [
      productDescription,
      record.note?.trim(),
      record.delivery &&
        [
          record.delivery.referenceNumber,
          record.delivery.status,
          record.delivery.deliveredAt?.slice(0, 10),
        ]
          .filter(Boolean)
          .join(" "),
    ]
      .filter(Boolean)
      .join(" / "),
    quantity: record.totalQuantity,
    amount: null,
    status: record.status,
    createdAt: record.date || record.createdAt,
  };
}

/* -------------------------------------------------------------------------- */
/* Customer request mappers                                                   */
/* -------------------------------------------------------------------------- */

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
    ...(type !== undefined && {
      customerType: type.toUpperCase(),
    }),
    ...(status !== undefined && {
      status: status.toUpperCase(),
    }),
  };
}

function mapCustomerParams(params?: CustomerListParams) {
  if (!params) return undefined;

  const { type, status, ...rest } = params;

  return {
    ...rest,
    ...(type && {
      customerType: type.toUpperCase(),
    }),
    ...(status && {
      status: status.toUpperCase(),
    }),
  };
}

/* -------------------------------------------------------------------------- */
/* Customers service                                                          */
/* -------------------------------------------------------------------------- */

export const customersService = {
  /* List customers */
  async list(
    params?: CustomerListParams,
  ): Promise<PaginatedResponse<Customer>> {
    const response = await apiClient.get<
      ApiListResponse<BackendCustomer>
    >(
      API_ENDPOINTS.CUSTOMERS.LIST,
      {
        params: mapCustomerParams(params),
      },
    );

    return toPaginated({
      ...response,
      data: response.data.map(mapCustomer),
    });
  },

  /* Get all customers for dropdowns */
  async listAll(): Promise<Customer[]> {
    const first = await customersService.list({
      limit: 100,
    });

    const remaining = await Promise.all(
      Array.from(
        {
          length: Math.max(
            0,
            first.meta.totalPages - 1,
          ),
        },
        (_, index) =>
          customersService.list({
            limit: 100,
            page: index + 2,
          }),
      ),
    );

    return [
      ...first.data,
      ...remaining.flatMap((page) => page.data),
    ];
  },

  /* Get customer details */
  async getById(id: ID): Promise<Customer> {
    const raw = unwrap(
      await apiClient.get<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.DETAIL(id),
      ),
    );

    return mapCustomer(raw);
  },

  /* Create customer */
  async create(
    input: CreateCustomerInput,
  ): Promise<Customer> {
    const raw = unwrap(
      await apiClient.post<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.LIST,
        mapCustomerInput(input),
      ),
    );

    return mapCustomer(raw);
  },

  /* Update customer */
  async update(
    id: ID,
    input: UpdateCustomerInput,
  ): Promise<Customer> {
    const raw = unwrap(
      await apiClient.patch<ApiResponse<BackendCustomer>>(
        API_ENDPOINTS.CUSTOMERS.DETAIL(id),
        mapCustomerInput(input),
      ),
    );

    return mapCustomer(raw);
  },

  /* Delete customer */
  async remove(id: ID): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.CUSTOMERS.DETAIL(id),
    );
  },

  /* Get customer quantity summary */
  async quantitySummary(
    id: ID,
    params?: CustomerQuantityParams,
  ): Promise<CustomerQuantitySummary> {
    const response =
      await apiClient.get<BackendCustomerHistoryResponse>(
        API_ENDPOINTS.CUSTOMERS.HISTORY(id),
        {
          params: {
            from: params?.from,
            to: params?.to,
          },
        },
      );

    return response.data.summary;
  },

  /* Get customer history */
  async history(
    id: ID,
    params?: CustomerHistoryParams,
  ): Promise<PaginatedResponse<CustomerHistoryEntry>> {
    const backendType =
      params?.type === "reservation"
        ? "RESERVATION"
        : params?.type === "stock_out"
          ? "STOCK_OUT"
          : params?.type === "stock_in"
            ? "STOCK_IN"
            : undefined;

    const response =
      await apiClient.get<BackendCustomerHistoryResponse>(
        API_ENDPOINTS.CUSTOMERS.HISTORY(id),
        {
          params: {
            page: params?.page ?? 1,
            limit: params?.limit ?? 10,
            type: backendType,
          },
        },
      );

    const history = response.data?.history ?? [];
    const pagination = response.pagination;

    const page = pagination?.page ?? params?.page ?? 1;
    const limit = pagination?.limit ?? params?.limit ?? 10;
    const total = pagination?.total ?? history.length;
    const totalPages = pagination?.totalPages ?? 1;

    return {
      data: history.map(mapCustomerHistory),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  },
};