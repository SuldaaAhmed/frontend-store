export { ProductTable } from "@/features/products/components/product-table";
export { ProductForm } from "@/features/products/components/product-form";
export { ProductDialog } from "@/features/products/components/product-dialog";
export { ProductDetails } from "@/features/products/components/product-details";
export { ProductHistory } from "@/features/products/components/product-history";
export { ProductStockSummary } from "@/features/products/components/product-stock-summary";
export { ProductFormView } from "@/features/products/components/product-form-view";
export { ProductDetailsView } from "@/features/products/components/product-details-view";
export { ProductHistoryView } from "@/features/products/components/product-history-view";
export {
  useProducts,
  useProduct,
  useProductOptions,
  useProductHistory,
  useProductStockSummary,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  productKeys,
} from "@/features/products/hooks/use-products";
export { productSchema } from "@/features/products/schemas/product.schema";
export type {
  Product,
  ProductListParams,
  CreateProductInput,
  UpdateProductInput,
  ProductHistoryEntry,
  ProductStockSummary as ProductStockSummaryType,
} from "@/features/products/types/product.types";
