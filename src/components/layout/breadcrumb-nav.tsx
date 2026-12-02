"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Slash } from "lucide-react";

import { cn } from "@/lib/utils";
import { getBreadcrumbs } from "@/lib/navigation";
import type { BreadcrumbItem } from "@/types/navigation.types";

export interface BreadcrumbNavProps {
  /** Override the auto-resolved breadcrumbs. */
  items?: BreadcrumbItem[];
  className?: string;
  separator?: "chevron" | "slash";
}

export function BreadcrumbNav({ items, className, separator = "chevron" }: BreadcrumbNavProps) {
  const pathname = usePathname();
  const crumbs = items ?? (pathname ? getBreadcrumbs(pathname) : []);

  if (crumbs.length === 0) return null;

  const Separator = separator === "chevron" ? ChevronRight : Slash;

  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex items-center gap-1.5 text-sm whitespace-nowrap">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1 || crumb.current;
          return (
            <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && <Separator className="text-muted-foreground/60 size-3.5 shrink-0" />}
              {isLast || !crumb.href ? (
                <span aria-current={isLast ? "page" : undefined} className="truncate font-medium">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="text-muted-foreground hover:text-foreground truncate transition-colors">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
