"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { DEBOUNCE_DELAY } from "@/lib/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/ui/input";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  debounce?: number;
  autoFocus?: boolean;
  ariaLabel?: string;
  disabled?: boolean;
}

/** Debounced search box. Typing does not trigger a request per keystroke. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  className,
  debounce = DEBOUNCE_DELAY,
  autoFocus,
  ariaLabel = "Search",
  disabled,
}: SearchInputProps) {
  const [term, setTerm] = React.useState(value);
  const debounced = useDebounce(term, debounce);

  React.useEffect(() => {
    if (debounced !== value) onChange(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // Keep local state in sync when the parent resets the value (e.g. "Reset filters").
  // Adjusting during render (instead of in an effect) avoids an extra paint with stale text.
  const [lastValue, setLastValue] = React.useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== debounced) setTerm(value);
  }

  return (
    <div className={cn("relative w-full sm:max-w-xs", className)}>
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
      <Input
        type="search"
        value={term}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        onChange={(event) => setTerm(event.target.value)}
        placeholder={placeholder}
        className="pr-8 pl-8 [&::-webkit-search-cancel-button]:hidden"
      />
      {term && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setTerm("")}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
