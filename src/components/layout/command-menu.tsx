"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "cmdk";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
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
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground inline-flex size-10 shrink-0 items-center justify-center gap-2 rounded-md border text-sm transition-colors md:h-9 md:w-36 md:justify-start md:px-2.5 xl:w-48 cursor-pointer",
          className,
        )}
        aria-label="Open command menu"
      >
        <Search className="size-4" />
        <span className="hidden flex-1 text-left md:inline">Search…</span>
        <kbd className="bg-muted text-muted-foreground pointer-events-none hidden xl:inline-flex h-5 items-center gap-0.5 rounded border px-1.5 font-mono text-[10px] font-medium">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined} className="p-0 sm:p-0">
          <DialogTitle className="sr-only">Command menu</DialogTitle>
          <Command className="min-w-0">
            <CommandInput aria-label="Search pages and actions" className="h-13 w-full min-w-0 border-b pr-12 pl-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset" placeholder="Type a page or action…" />
            <CommandList className="max-h-[min(24rem,calc(100dvh-7rem))] overflow-y-auto overscroll-contain p-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground">
              <CommandEmpty className="p-3 text-sm text-muted-foreground">No results found.</CommandEmpty>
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
                          className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm wrap-anywhere aria-selected:bg-accent"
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
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { NAV_ITEMS };
