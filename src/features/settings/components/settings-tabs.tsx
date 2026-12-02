"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Store, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/settings", label: "Store", icon: Store },
  { href: "/settings/profile", label: "Profile", icon: UserRound },
  { href: "/settings/notifications", label: "Notifications", icon: Bell },
];

/** Horizontal tab strip linking the three settings pages. */
export function SettingsTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings sections" className={cn("border-b", className)}>
      <ul className="flex gap-1">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                  active ? "border-primary text-primary" : "text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                <tab.icon className="size-4" />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
