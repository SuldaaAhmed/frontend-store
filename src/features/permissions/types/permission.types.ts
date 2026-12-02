import type { BaseEntity } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";

export interface PermissionRecord extends BaseEntity {
  /** Full identifier, e.g. `product:view`. */
  name: string;
  module: string;
  action: string;
  description?: string | null;
}

export interface PermissionGroup {
  module: string;
  label: string;
  description?: string | null;
  permissions: PermissionRecord[];
}

export interface PermissionListParams extends ListParams {
  module?: string;
}

export interface PermissionListResponse {
  items: PermissionRecord[];
  groups: PermissionGroup[];
  total: number;
}
