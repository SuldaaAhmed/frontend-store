"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "cmdk";

import { cn } from "@/lib/utils";
import { NAV_GROUPS, NAV_ITEMS, QUICK_LINKS } from "@/lib/navigation";
import { usePermissions } from "@/hooks/use-permissions";
import type { QuickLink } from "@/types/navigation.types";

type CommandEntry = { label: string; url: string; icon: QuickLink["icon"]; group: string; keywords?: string[] };

export function CommandMenu({ className }: { className?: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const { hasPermission } = usePermissions();

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = React.useMemo(() => {
    const visibleNav = NAV_GROUPS.map((group) => ({
      label: group.label,
      entries: group.items
        .filter((item) => !item.permission || hasPermission(item.permission))
        .map<CommandEntry>((item) => ({ label: item.title, url: item.url, icon: item.icon, group: group.label, keywords: item.description ? [item.description] : [] })),
    })).filter((group) => group.entries.length > 0);

    const quick: CommandEntry[] = QUICK_LINKS.filter((link) => !link.permission || hasPermission(link.permission)).map(
      (link) => ({ label: link.title, url: link.url, icon: link.icon, group: "Quick links", keywords: link.keywords ?? [] }),
    );

    return [...visibleNav, { label: "Quick links", entries: quick }];
  }, [hasPermission]);

  const run = (url: string) => {
    setOpen(false);
    router.push(url);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground inline-flex h-8 w-48 items-center gap-2 rounded-md border px-2.5 text-sm transition-colors lg:w-56 cursor-pointer",
          className,
        )}
        aria-label="Open command menu"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="bg-muted text-muted-foreground pointer-events-none inline-flex h-5 items-center gap-0.5 rounded border px-1.5 font-mono text-[10px] font-medium">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Command menu">
        <CommandInput placeholder="Type a page or action…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {groups.map((group, index) => (
            <React.Fragment key={group.label}>
              {index > 0 && <CommandSeparator />}
              <CommandGroup heading={group.label}>
                {group.entries.map((entry) => {
                  const Icon = entry.icon;
                  return (
                    <CommandItem
                      key={`${group.label}-${entry.url}`}
                      value={`${entry.label} ${entry.keywords?.join(" ") ?? ""}`}
                      onSelect={() => run(entry.url)}
                      className="cursor-pointer"
                    >
                      <Icon className="text-muted-foreground size-4" />
                      {entry.label}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </React.Fragment>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}

export { NAV_ITEMS };
