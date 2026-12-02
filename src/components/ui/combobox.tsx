"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "cmdk";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  keywords?: string[];
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string | null;
  onChange?: (value: string | undefined) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-invalid"?: boolean;
  /** Render a custom option row. */
  renderOption?: (option: ComboboxOption, selected: boolean) => React.ReactNode;
}

/** Searchable select built on cmdk (used for products, customers, staff…). */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found.",
  disabled,
  className,
  id,
  renderOption,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          aria-invalid={props["aria-invalid"]}
          className={cn(
            "w-full justify-between px-3 font-normal",
            !selected && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">{selected ? selected.label : placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-56 p-0" align="start">
        <Command filter={(itemValue, search) => {
          const option = options.find((o) => o.value === itemValue);
          if (!option) return 0;
          const haystack = [option.label, option.description ?? "", ...(option.keywords ?? [])]
            .join(" ")
            .toLowerCase();
          return haystack.includes(search.toLowerCase()) ? 1 : 0;
        }}>
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <CommandInput placeholder={searchPlaceholder} className="h-9 pl-8 text-sm" />
          </div>
          <CommandList className="max-h-64">
            <CommandEmpty className="text-muted-foreground py-6 text-center text-sm">{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  onSelect={() => {
                    onChange?.(option.value === value ? undefined : option.value);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  {renderOption ? (
                    renderOption(option, option.value === value)
                  ) : (
                    <>
                      <span className="flex-1 truncate">{option.label}</span>
                      {option.description && (
                        <span className="text-muted-foreground ml-2 text-xs">{option.description}</span>
                      )}
                      <Check
                        className={cn(
                          "size-4 shrink-0",
                          option.value === value ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
