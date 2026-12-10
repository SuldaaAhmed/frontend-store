"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2, Minus, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { usePermissionGroups } from "@/features/permissions/hooks/use-permissions";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export interface PermissionMatrixProps {
  value: string[];
  onChange: (permissions: string[]) => void;
  disabled?: boolean;
  disabledReason?: string;
  error?: string;
  className?: string;
}

type TriState = "all" | "some" | "none";

function stateFor(groupPermissions: string[], selected: Set<string>): TriState {
  const count = groupPermissions.filter((p) => selected.has(p)).length;
  if (count === 0) return "none";
  if (count === groupPermissions.length) return "all";
  return "some";
}

/**
 * Module × action checkbox grid. Each row toggles the whole module; each cell toggles one
 * `<module>:<action>` permission string.
 */
export function PermissionMatrix({ value, onChange, disabled, disabledReason, error, className }: PermissionMatrixProps) {
  const { data: groups, isLoading, error: loadError, refetch } = usePermissionGroups();
  const selected = React.useMemo(() => new Set(value), [value]);

  const toggle = (permission: string) => {
    if (disabled) return;
    const next = new Set(selected);
    if (next.has(permission)) next.delete(permission);
    else next.add(permission);
    onChange([...next]);
  };

  const toggleGroup = (permissions: string[]) => {
    if (disabled) return;
    const next = new Set(selected);
    const allSelected = permissions.every((p) => next.has(p));
    for (const permission of permissions) {
      if (allSelected) next.delete(permission);
      else next.add(permission);
    }
    onChange([...next]);
  };

  const selectAll = () => {
    if (disabled || !groups) return;
    onChange(groups.flatMap((g) => g.permissions.map((p) => p.name)));
  };

  const clearAll = () => {
    if (disabled) return;
    onChange([]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="text-muted-foreground size-4" />
            Permissions
          </h4>
          <p className="text-muted-foreground text-xs">
            {selected.size} selected{disabled ? ` · ${disabledReason ?? "locked"}` : ""}
          </p>
        </div>
        {!disabled && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={selectAll} disabled={!groups} className="hover:text-foreground text-muted-foreground text-xs underline-offset-2 hover:underline disabled:opacity-50">
              Select all
            </button>
            <span className="text-muted-foreground text-xs">·</span>
            <button type="button" onClick={clearAll} className="hover:text-foreground text-muted-foreground text-xs underline-offset-2 hover:underline">
              Clear
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : loadError ? (
        <div className="text-destructive flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed px-3 py-4 text-sm">
          <span>Could not load the permission catalogue.</span>
          <button type="button" onClick={() => void refetch()} className="underline underline-offset-2">
            Retry
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          {groups?.map((group, index) => {
            const names = group.permissions.map((p) => p.name);
            const state = stateFor(names, selected);
            return (
              <div key={group.module} className={cn("grid min-w-0 grid-cols-1 gap-3 px-3 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]", index > 0 && "border-t")}>
                <label className={cn("flex items-start gap-3", disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer")}>
                  <span className="relative mt-0.5 inline-flex">
                    <Checkbox
                      checked={state === "all"}
                      disabled={disabled}
                      onCheckedChange={() => toggleGroup(names)}
                      aria-label={`Toggle all ${group.label} permissions`}
                      className={cn(state === "some" && "data-[state=checked]:border-primary data-[state=checked]:bg-primary/15 data-[state=checked]:text-primary")}
                    />
                    {state === "some" && (
                      <Minus className="pointer-events-none absolute inset-0 m-auto size-3.5 text-primary" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{group.label}</span>
                    {group.description && <span className="text-muted-foreground block truncate text-xs">{group.description}</span>}
                  </span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {group.permissions.map((permission) => {
                    const checked = selected.has(permission.name);
                    return (
                      <button
                        key={permission.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggle(permission.name)}
                        title={permission.description ?? permission.name}
                        aria-pressed={checked}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] transition-colors",
                          checked ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                          disabled && "cursor-not-allowed opacity-60",
                        )}
                      >
                        {checked && <Check className="size-3" />}
                        {permission.action.replace(/_/g, " ")}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {error && <p className="text-destructive text-xs font-medium">{error}</p>}
      {disabled && !isLoading && (
        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Loader2 className="size-3" />
          {disabledReason ?? "Locked"}
        </p>
      )}
      {groups && !disabled && !isLoading && (
        <p className="text-muted-foreground flex items-center gap-1 text-[11px]">
          <ChevronsUpDown className="size-3" />
          Use the module checkbox to grant or revoke every action in that module at once.
        </p>
      )}
      {!disabled && selected.size > 0 && (
        <div className="hidden">
          <Badge variant="outline">{selected.size}</Badge>
        </div>
      )}
    </div>
  );
}
