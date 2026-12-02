import Link from "next/link";
import { Compass } from "lucide-react";

import { DASHBOARD_HOME } from "@/lib/navigation";
import { Button } from "@/components/ui/button";

export default function DashboardNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-center py-24 text-center">
      <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-2xl">
        <Compass className="size-8" />
      </div>
      <p className="text-muted-foreground mt-6 text-sm font-medium tracking-widest uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Button asChild className="mt-6">
        <Link href={DASHBOARD_HOME}>Back to dashboard</Link>
      </Button>
    </div>
  );
}
