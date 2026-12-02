"use client";

import { useRouter } from "next/navigation";

import { useRole } from "@/features/roles/hooks/use-roles";
import { RolePermissionsEditor } from "@/features/roles/components/role-permissions-editor";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface RolePermissionsViewProps {
  roleId: string;
}

/** `/roles/[id]/permissions` page body. */
export function RolePermissionsView({ roleId }: RolePermissionsViewProps) {
  const router = useRouter();
  const { data: role, isLoading, error, refetch } = useRole(roleId);

  if (isLoading) return <PageLoader label="Loading role…" />;
  if (error || !role) {
    return <ErrorState error={error} title="Role not found" onRetry={() => void refetch()} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title="Role permissions"
        description={`Choose what users with the ${role.name} role can do.`}
        backHref={`/roles/${role.id}`}
        backLabel="Back to role"
      />
      <RolePermissionsEditor role={role} onSave={() => router.refresh()} />
    </div>
  );
}
