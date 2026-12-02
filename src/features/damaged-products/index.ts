export { DamagedProductTable } from "@/features/damaged-products/components/damaged-product-table";
export { DamagedProductForm } from "@/features/damaged-products/components/damaged-product-form";
export { DamagedProductActions } from "@/features/damaged-products/components/damaged-product-actions";
export { DamagedProductDetailsView } from "@/features/damaged-products/components/damaged-product-details-view";
export { NewDamagedProductView } from "@/features/damaged-products/components/new-damaged-product-view";
export {
  useDamagedProducts,
  useDamagedProduct,
  useCreateDamagedProduct,
  useApproveDamagedProduct,
  useRejectDamagedProduct,
  useDisposeDamagedProduct,
  useDeleteDamagedProduct,
  damagedProductKeys,
} from "@/features/damaged-products/hooks/use-damaged-products";
export { damagedProductSchema, damagedProductDecisionSchema } from "@/features/damaged-products/schemas/damaged-product.schema";
export type {
  DamagedProduct,
  DamagedProductListParams,
  CreateDamagedProductInput,
  UpdateDamagedProductInput,
  DamagedProductDecisionInput,
} from "@/features/damaged-products/types/damaged-product.types";
