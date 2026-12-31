"use client";

import * as React from "react";
import Link from "next/link";
import { MoreHorizontal, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Permission } from "@/lib/permissions";
import { usePermissions } from "@/hooks/use-permissions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface RowAction {
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  variant?: "default" | "destructive";
  disabled?: boolean;
  hidden?: boolean;
  permission?: Permission | Permission[];
  separatorBefore?: boolean;
  /** Short description shown under the label in menus. */
  description?: string;
}

/** Filters actions by permission + visibility. */
export function useVisibleActions(actions: RowAction[]): RowAction[] {
  const { hasPermission } = usePermissions();
  return React.useMemo(
    () => actions.filter((a) => !a.hidden && (!a.permission || hasPermission(a.permission))),
    [actions, hasPermission],
  );
}

export interface RowActionsProps {
  actions: RowAction[];
  label?: string;
  align?: "start" | "center" | "end";
  className?: string;
}

/** "…" dropdown for table rows. */
export function RowActions({ actions, label = "Row actions", align = "end", className }: RowActionsProps) {
  const visible = useVisibleActions(actions);
  if (visible.length === 0) return null;

  return (
    <div className={cn("flex justify-end", className)} onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={label} className="text-muted-foreground">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-48">
          <DropdownMenuLabel className="text-muted-foreground text-xs">Actions</DropdownMenuLabel>
          {visible.map((action, index) => {
            const Icon = action.icon;
            const content = (
              <>
                {Icon && <Icon className="size-4" />}
                <span className="flex-1">{action.label}</span>
              </>
            );
            return (
              <React.Fragment key={`${action.label}-${index}`}>
                {action.separatorBefore && <DropdownMenuSeparator />}
                {action.href ? (
                  <DropdownMenuItem asChild variant={action.variant} disabled={action.disabled}>
                    <Link href={action.href}>{content}</Link>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    variant={action.variant}
                    disabled={action.disabled}
                    onSelect={(event) => {
                      event.preventDefault();
                      action.onClick?.();
                    }}
                  >
                    {content}
                  </DropdownMenuItem>
                )}
              </React.Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Inline icon buttons with tooltips (view / edit / delete). */
export function InlineActions({ actions, className }: { actions: RowAction[]; className?: string }) {
  const visible = useVisibleActions(actions);
  if (visible.length === 0) return null;

  return (
    <div className={cn("flex items-center justify-end gap-1", className)} onClick={(event) => event.stopPropagation()}>
      {visible.map((action, index) => {
        const Icon = action.icon;
        const href = action.disabled ? undefined : action.href;
        const button = (
          <Button
            asChild={Boolean(href)}
            type={href ? undefined : "button"}
            variant="ghost"
            size="icon-sm"
            aria-label={action.label}
            disabled={action.disabled}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              action.variant === "destructive" && "hover:bg-destructive/10 hover:text-destructive",
            )}
            onClick={action.onClick}
          >
            {href ? <Link href={href}>{Icon && <Icon className="size-4" />}</Link> : Icon && <Icon className="size-4" />}
          </Button>
        );
        return (
          <Tooltip key={`${action.label}-${index}`}>
            <TooltipTrigger asChild>
              {button}
            </TooltipTrigger>
            <TooltipContent>{action.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
