"use client";

import { useApiMutation, useApiQuery, usePaginatedList } from "@/hooks/use-api";
import { usersService } from "@/services/users.service";
import type { ID } from "@/types/common.types";
import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserStatusInput,
  UserListParams,
} from "@/features/users/types/user.types";

export const userKeys = {
  all: ["users"] as const,
  lists: () => ["users", "list"] as const,
  list: (params: UserListParams) => ["users", "list", params] as const,
  details: () => ["users", "detail"] as const,
  detail: (id: ID) => ["users", "detail", id] as const,
};

export function useUsers(params: UserListParams, enabled = true) {
  return usePaginatedList(userKeys.list(params), () => usersService.list(params), enabled);
}

export function useUser(id?: ID | null) {
  return useApiQuery(userKeys.detail(id ?? ""), () => usersService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateUser() {
  return useApiMutation<CreateUserInput, unknown>({
    mutationFn: (input) => usersService.create(input),
    invalidate: [userKeys.lists()],
    successMessage: (user) => `${(user as { name?: string }).name ?? "User"} created successfully`,
  });
}

export function useUpdateUser() {
  return useApiMutation<{ id: ID; input: UpdateUserInput }, unknown>({
    mutationFn: ({ id, input }) => usersService.update(id, input),
    invalidate: [userKeys.lists(), userKeys.details()],
    successMessage: "User updated successfully",
  });
}

export function useUpdateUserStatus() {
  return useApiMutation<{ id: ID; input: UpdateUserStatusInput }, unknown>({
    mutationFn: ({ id, input }) => usersService.updateStatus(id, input),
    invalidate: [userKeys.lists(), userKeys.details()],
    successMessage: (_data, vars) => `User marked as ${vars.input.status}`,
  });
}

export function useResetUserPassword() {
  return useApiMutation<{ id: ID; newPassword: string }, void>({
    mutationFn: ({ id, newPassword }) => usersService.resetPassword(id, newPassword),
    successMessage: "Password reset and existing sessions ended",
  });
}

export function useDeleteUser() {
  return useApiMutation<ID, void>({
    mutationFn: (id) => usersService.remove(id).then(() => undefined),
    invalidate: [userKeys.lists(), userKeys.details()],
    successMessage: "User deactivated",
  });
}
