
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
  availableQuantity?: number;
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
    availableQuantity: raw.availableQuantity,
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
    type Entry = {
      id: string; productId: string; direction: "IN" | "OUT"; quantity: number; stockAfter: number;
      movementType: "STOCK_IN" | "STOCK_OUT" | "ADJUSTMENT_IN" | "ADJUSTMENT_OUT" | "DAMAGED_OUT";
      referenceId: string; displayReference?: string; displayNote?: string | null; note: string | null;
      performedAt: string; performedBy?: { name?: string };
    };
    const response = await apiClient.get<Omit<ApiListResponse<Entry>, "data"> & { data: { history: Entry[] } }>(
      API_ENDPOINTS.PRODUCTS.HISTORY(id),
      { params },
    );

    const data = response.data.history.map((row): ProductHistoryEntry => ({
      id: row.id, productId: row.productId, createdAt: row.performedAt,
      type: row.movementType === "STOCK_IN" ? "stock_in" : row.movementType === "STOCK_OUT" ? "stock_out"
        : row.movementType === "DAMAGED_OUT" ? "damage" : "adjustment",
      quantity: row.direction === "OUT" ? -row.quantity : row.quantity,
      balanceAfter: row.stockAfter, reference: row.displayReference ?? row.referenceId,
      note: row.displayNote ?? row.note, userName: row.performedBy?.name,
    }));
    return toPaginated({ ...response, data });
  },

  async stockSummary(id: ID): Promise<ProductStockSummary> {
    const { product, summary } = unwrap(await apiClient.get<ApiResponse<{
      product: { unit: ProductStockSummary["unit"]; minimumStock: number };
      summary: { currentStock: number; totalIn: number; totalOut: number };
    }>>(API_ENDPOINTS.PRODUCTS.HISTORY(id), { params: { limit: 1 } }));
    const quantity = summary.currentStock;
    return {
      productId: id, quantity, unit: product.unit, minStockLevel: product.minimumStock,
      status: quantity <= 0 ? "out_of_stock" : quantity <= product.minimumStock ? "low_stock" : "in_stock",
      totalIn: summary.totalIn, totalOut: summary.totalOut,
    };
  },
};
