"use client";

import { useFormNavigation } from "@/components/shared/route-form-dialog";

import { useUser } from "@/features/users/hooks/use-users";
import { UserForm } from "@/features/users/components/user-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";

export interface UserFormViewProps {
  userId?: string;
}

/** Create / edit user page body. */
export function UserFormView({ userId }: UserFormViewProps) {
  const router = useFormNavigation();
  const isEdit = Boolean(userId);
  const { data: user, isLoading, error, refetch } = useUser(userId);

  if (isEdit && isLoading) return <PageLoader label="Loading user…" />;
  if (isEdit && (error || !user)) {
    return <ErrorState error={error} title="User not found" onRetry={() => void refetch()} />;
  }

  const backHref = isEdit && user ? `/users/${user.id}` : "/users";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title={isEdit ? `Edit ${user?.name ?? "user"}` : "New user"}
        description={isEdit ? "Update this team member's details, role and password." : "Invite a team member and choose what they can do."}
        backHref={backHref}
        backLabel={isEdit ? "Back to user" : "Back to users"}
      />
      <Card>
        <CardHeader>
          <CardTitle>User details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <UserForm
            user={user}
            submitLabel={isEdit ? "Save changes" : "Create user"}
            onSuccess={(saved) => {
              const id = isEdit ? userId : (saved as { id?: string } | null)?.id;
              router.push(id ? `/users/${id}` : "/users");
              router.refresh();
            }}
            onCancel={() => router.push(backHref)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
