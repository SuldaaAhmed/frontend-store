"use client";

import * as React from "react";
import { useState } from "react";
import { Search, ShieldCheck } from "lucide-react";

import { parsePermission } from "@/lib/permissions";
import { usePermissionGroups } from "@/features/permissions/hooks/use-permissions";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoader } from "@/components/shared/page-loader";

/** Read-only catalogue of every permission the application knows about. */
export function PermissionsCatalogue() {
  const { data: groups, isLoading, error, refetch } = usePermissionGroups();
  const [search, setSearch] = useState("");

  if (isLoading) return <PageLoader label="Loading permissions…" />;
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;

  const query = search.trim().toLowerCase();
  const filtered = (groups ?? [])
    .map((group) => ({
      ...group,
      permissions: query
        ? group.permissions.filter(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              p.action.toLowerCase().includes(query) ||
              p.module.toLowerCase().includes(query) ||
              group.label.toLowerCase().includes(query),
          )
        : group.permissions,
    }))
    .filter((group) => group.permissions.length > 0);

  const total = groups?.reduce((sum, g) => sum + g.permissions.length, 0) ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Permissions"
        description="Every capability in StockFlow. Permissions are grouped by module and granted to users through roles."
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search modules or actions…" className="max-w-sm" />
        <span className="text-muted-foreground text-sm">
          {filtered.length} of {groups?.length ?? 0} modules · {total} permissions
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((group) => (
          <Card key={group.module}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="text-muted-foreground size-4" />
                {group.label}
                <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                  {group.module}
                </Badge>
              </CardTitle>
              {group.description && <CardDescription>{group.description}</CardDescription>}
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {group.permissions.map((permission) => (
                  <li key={permission.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium capitalize">{parsePermission(permission.name).action.replace(/_/g, " ")}</p>
                      <p className="text-muted-foreground truncate font-mono text-[11px]">{permission.name}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-muted-foreground flex flex-col items-center gap-2 py-12 text-center text-sm">
          <Search className="size-6" />
          No permissions match “{search}”.
        </div>
      )}
    </div>
  );
}
