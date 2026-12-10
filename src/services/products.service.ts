
import { apiClient, toPaginated, unwrap } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ID } from "@/types/common.types";
import type { PaginatedResponse } from "@/types/pagination.types";
import type { ApiResponse, ApiListResponse } from "@/types/api.types";
import type {
  CreateProductInput,
  Product,
  ProductHistoryEntry,
  ProductListParams,
  ProductStockSummary,
  UpdateProductInput,
} from "@/features/products/types/product.types";

interface BackendProduct {
  id: string;
  name: string;
  categoryId: string;
  category?: Product["category"];
  unit: Product["unit"];
  minimumStock?: number | null;
  status: string;
  inventory?: {
    currentQuantity?: number | null;
  } | null;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string | null;
  sellingPrice?: number | null;
}

function mapProduct(raw: BackendProduct): Product {
  return {
    id: raw.id,
    name: raw.name,
    categoryId: raw.categoryId,
    category: raw.category,
    unit: raw.unit,
    minStockLevel: Number(raw.minimumStock ?? 0),
    quantity: Number(raw.inventory?.currentQuantity ?? 0),
    status: raw.status.toLowerCase() as Product["status"],
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    imageUrl: raw.imageUrl ?? null,
    sellingPrice: raw.sellingPrice ?? undefined,
  };
}

function mapProductInput(input: CreateProductInput | UpdateProductInput) {
  const { minStockLevel, status, ...rest } = input;

  return {
    ...rest,
    ...(minStockLevel !== undefined && {
      minimumStock: minStockLevel,
    }),
    ...(status !== undefined && {
      status: status.toUpperCase(),
    }),
  };
}

export const productsService = {
  async list(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<ApiListResponse<BackendProduct>>(
      API_ENDPOINTS.PRODUCTS.LIST,
      {
        params: {
          ...params,
          ...(params?.status && {
            status: params.status.toUpperCase(),
          }),
        },
      },
    );

    return toPaginated({
      ...response,
      data: response.data.map(mapProduct),
    });
  },

  async getById(id: ID): Promise<Product> {
    const raw = unwrap(
      await apiClient.get<ApiResponse<BackendProduct>>(
        API_ENDPOINTS.PRODUCTS.DETAIL(id),
      ),
    );

    return mapProduct(raw);
  },

  async create(input: CreateProductInput): Promise<Product> {
    const raw = unwrap(
      await apiClient.post<ApiResponse<BackendProduct>>(
        API_ENDPOINTS.PRODUCTS.LIST,
        mapProductInput(input),
      ),
    );

    return mapProduct(raw);
  },

  async update(id: ID, input: UpdateProductInput): Promise<Product> {
    const raw = unwrap(
      await apiClient.patch<ApiResponse<BackendProduct>>(
        API_ENDPOINTS.PRODUCTS.DETAIL(id),
        mapProductInput(input),
      ),
    );

    return mapProduct(raw);
  },

  async remove(id: ID): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.PRODUCTS.DETAIL(id));
  },

  async history(
    id: ID,
    params?: { page?: number; limit?: number },
  ): Promise<PaginatedResponse<ProductHistoryEntry>> {
    const response = await apiClient.get<ApiListResponse<ProductHistoryEntry>>(
      API_ENDPOINTS.PRODUCTS.HISTORY(id),
      { params },
    );

    return toPaginated(response);
  },

  async stockSummary(id: ID): Promise<ProductStockSummary> {
    return unwrap(
      await apiClient.get<ApiResponse<ProductStockSummary>>(
        `${API_ENDPOINTS.PRODUCTS.DETAIL(id)}/stock-summary`,
      ),
    );
  },
};
