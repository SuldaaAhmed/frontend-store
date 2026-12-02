export { RoleTable } from "@/features/roles/components/role-table";
export { RoleForm } from "@/features/roles/components/role-form";
export { RoleDialog } from "@/features/roles/components/role-dialog";
export { RoleDetails, summariseRolePermissions } from "@/features/roles/components/role-details";
export { PermissionMatrix } from "@/features/roles/components/permission-matrix";
export { RolePermissionsEditor } from "@/features/roles/components/role-permissions-editor";
export { RoleFormView } from "@/features/roles/components/role-form-view";
export { RoleDetailsView } from "@/features/roles/components/role-details-view";
export { RolePermissionsView } from "@/features/roles/components/role-permissions-view";
export {
  useRoles,
  useRole,
  useRoleOptions,
  useRolePermissions,
  useCreateRole,
  useUpdateRole,
  useUpdateRolePermissions,
  useDeleteRole,
  roleKeys,
} from "@/features/roles/hooks/use-roles";
export { usePermissionGroups, permissionKeys } from "@/features/permissions/hooks/use-permissions";
export { roleSchema, rolePermissionsSchema } from "@/features/roles/schemas/role.schema";
export type {
  Role,
  RoleListParams,
  CreateRoleInput,
  UpdateRoleInput,
  UpdateRolePermissionsInput,
} from "@/features/roles/types/role.types";
