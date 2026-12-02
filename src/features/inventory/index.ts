export { InventoryTable } from "@/features/inventory/components/inventory-table";
export { InventoryHistory } from "@/features/inventory/components/inventory-history";
export { InventorySummaryCards } from "@/features/inventory/components/inventory-summary-cards";
export { InventoryDetails } from "@/features/inventory/components/inventory-details";
export { InventoryDetailsView } from "@/features/inventory/components/inventory-details-view";
export {
  useInventory,
  useLowStock,
  useOutOfStock,
  useInventoryHistory,
  useInventoryDetail,
  useInventorySummary,
  inventoryKeys,
} from "@/features/inventory/hooks/use-inventory";
export type {
  InventoryItem,
  InventoryMovement,
  InventoryListParams,
  InventoryHistoryParams,
  InventoryStats,
  InventoryDetail,
  InventorySummary,
} from "@/features/inventory/types/inventory.types";
