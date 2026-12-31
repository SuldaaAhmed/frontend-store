import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { DeliveryStatus, EntityStatusValue } from "@/lib/constants";

export interface DeliveryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  bonusQuantity?: number;
  bonusReason?: string | null;
  unit?: string;
}

export interface DeliveryParty extends NamedRef {
  phone?: string | null;
}

export interface Delivery extends BaseEntity {
  invoiceOfficerName?: string;
  podSubmitted?: boolean;
  invoiceReady?: boolean;
  reference: string;
  stockOutId?: string | null;
  customerId: string;
  customer: DeliveryParty;
  customerAddress?: string | null;
  deliveryStaffId?: string | null;
  deliveryStaff?: DeliveryParty | null;
  items: DeliveryItem[];
  totalItems: number;
  status: DeliveryStatus;
  scheduledAt: string;
  deliveredAt?: string | null;
  failedReason?: string | null;
  note?: string | null;
  createdBy?: string | null;
}

export interface DeliveryListParams extends ListParams {
  status?: DeliveryStatus;
  deliveryStaffId?: string;
  customerId?: string;
}

export interface UpdateDeliveryStatusInput {
  status: DeliveryStatus;
  note?: string;
}

export interface DeliveryStaff extends BaseEntity {
  name: string;
  phone: string;
  email?: string | null;
  vehicleType?: string | null;
  vehiclePlate?: string | null;
  status: EntityStatusValue;
  activeDeliveries: number;
  totalDelivered: number;
  avatarUrl?: string | null;
}

export interface DeliveryStaffListParams extends ListParams {
  status?: EntityStatusValue;
}

export interface CreateDeliveryStaffInput {
  name: string;
  phone: string;
  email?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  status: EntityStatusValue;
}

export type UpdateDeliveryStaffInput = Partial<CreateDeliveryStaffInput>;
export type DeliveryStaffFormValues = CreateDeliveryStaffInput;
