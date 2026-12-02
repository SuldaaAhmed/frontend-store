"use client";

import { useRouter } from "next/navigation";

import { VerificationForm } from "@/features/verification/components/verification-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** `/verification/new` page body. */
export function NewVerificationView() {
  const router = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title="Request verification"
        description="Ask a reviewer to physically count stock against an expected list."
        backHref="/verification"
        backLabel="Back to verification"
      />
      <Card>
        <CardHeader>
          <CardTitle>Verification details</CardTitle>
          <CardDescription>Fields marked with an asterisk are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <VerificationForm
            onSuccess={(saved) => {
              const id = (saved as { id?: string } | null)?.id;
              router.push(id ? `/verification/${id}` : "/verification");
              router.refresh();
            }}
            onCancel={() => router.push("/verification")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
