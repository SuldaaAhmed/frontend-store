import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { UiDemo } from "./ui-demo";

export const metadata: Metadata = {
  title: "UI demo (dev only)",
  robots: { index: false, follow: false },
};

// Rendered per request so `notFound()` below answers with a real 404 status in production builds.
export const dynamic = "force-dynamic";

/**
 * Step 02 of the implementation plan asks for a demo page to exercise form, dialog, table and toast
 * primitives. It exists only in development — a production build answers 404 so it never ships.
 */
export default function UiDemoPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="UI demo"
        description="Development-only playground for the design-system primitives: form validation, dialog, data table and toasts."
      />
      <UiDemo />
    </div>
  );
}
