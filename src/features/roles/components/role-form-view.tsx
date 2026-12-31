"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useRole } from "@/features/roles/hooks/use-roles";
import { RoleForm } from "@/features/roles/components/role-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface RoleFormViewProps {
  roleId?: string;
}

/** Create / edit role page body (includes the permission matrix on create). */
export function RoleFormView({ roleId }: RoleFormViewProps) {
  const router = useFormNavigation();
  const isEdit = Boolean(roleId);
  const { data: role, isLoading, error, refetch } = useRole(roleId);

  if (isEdit && isLoading) return <PageLoader label="Loading role…" />;
  if (isEdit && (error || !role)) {
    return <ErrorState error={error} title="Role not found" onRetry={() => void refetch()} />;
  }

  const backHref = isEdit && role ? `/roles/${role.id}` : "/roles";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={isEdit ? `Edit ${role?.name ?? "role"}` : "New role"}
        description={isEdit ? "Update the role name and description." : "Bundle permissions into a role you can assign to users."}
        backHref={backHref}
        backLabel={isEdit ? "Back to role" : "Back to roles"}
      />
      <Card>
        <CardHeader>
          <CardTitle>Role details</CardTitle>
          <CardDescription>{isEdit ? "Fields marked with an asterisk are required." : "Pick the permissions this role grants. You can change them later."}</CardDescription>
        </CardHeader>
        <CardContent>
          <RoleForm
            role={role}
            hidePermissions={isEdit}
            submitLabel={isEdit ? "Save changes" : "Create role"}
            onSuccess={(saved) => {
              const id = isEdit ? roleId : (saved as { id?: string } | null)?.id;
              router.push(id ? `/roles/${id}` : "/roles");
              router.refresh();
            }}
            onCancel={() => router.push(backHref)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
