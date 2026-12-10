import type { BaseEntity, NamedRef } from "@/types/common.types";
import type { ListParams } from "@/types/pagination.types";
import type { UserStatus } from "@/types/api.types";

export interface User extends BaseEntity {
  name: string;
  username?: string | null;
  email: string;
  phone?: string | null;
  roleId: string;
  role: NamedRef;
  status: UserStatus;
  avatarUrl?: string | null;
  permissions?: string[];
  lastLoginAt?: string | null;
}

export interface UserListParams extends ListParams {
  status?: UserStatus;
  roleId?: string;
}

export interface CreateUserInput {
  name: string;
  username: string;
  email: string;
  phone?: string;
  roleId: string;
  password: string;
  status: UserStatus;
}

export type UpdateUserInput = Partial<Omit<CreateUserInput, "password">> & { password?: string };
export type UserFormValues = Omit<CreateUserInput, "password"> & { password?: string };

export interface UpdateUserStatusInput {
  status: UserStatus;
}
