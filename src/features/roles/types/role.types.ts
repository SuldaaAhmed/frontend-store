import type { BaseEntity } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";

export interface Role extends BaseEntity {
  name: string;
  description?: string | null;
  permissions: string[];
  userCount: number;
  /** Built-in roles cannot be deleted. */
  isSystem: boolean;
  status?: "ACTIVE" | "INACTIVE";
}

export type RoleListParams = ListParams;

export interface CreateRoleInput {
  name: string;
  description?: string;
  permissions?: string[];
}

export type UpdateRoleInput = Partial<CreateRoleInput>;
export type RoleFormValues = CreateRoleInput;

export interface UpdateRolePermissionsInput {
  permissions: string[];
}
