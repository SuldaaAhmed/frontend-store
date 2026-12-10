import { Boxes, ShieldCheck, Truck, BarChart3 } from "lucide-react";

import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";

const HIGHLIGHTS = [
  { icon: Boxes, title: "Live inventory", text: "Track stock levels, low-stock alerts and valuation in real time." },
  { icon: Truck, title: "Stock in & out", text: "Record purchases, returns, sales, samples and deliveries." },
  { icon: ShieldCheck, title: "Verification workflow", text: "Approve adjustments, reservations and damage reports." },
  { icon: BarChart3, title: "Insightful reports", text: "Export printable, audit-ready reports in PDF or CSV." },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 size-[520px] rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-20 size-[420px] rounded-full bg-info/15 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-icon.svg" alt="" className="size-10" />
          <div>
            <p className="text-lg leading-tight font-semibold">{APP_NAME}</p>
            <p className="text-sidebar-foreground/60 text-xs">{APP_DESCRIPTION}</p>
          </div>
        </div>

        <div className="relative max-w-md space-y-8">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">
            Run your store with
            <span className="text-sidebar-primary block">confidence.</span>
          </h1>
          <ul className="space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="bg-sidebar-accent flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="text-sidebar-primary size-5" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-sidebar-foreground/60 text-sm">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sidebar-foreground/50 relative text-xs">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-w-0 flex-col px-4 py-6 sm:px-8 sm:py-10">
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-icon.svg" alt="" className="size-9" />
          <p className="text-lg font-semibold">{APP_NAME}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
