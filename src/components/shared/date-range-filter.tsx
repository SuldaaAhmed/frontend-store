"use client";

import * as React from "react";
import { CalendarIcon, X } from "lucide-react";
import { type DateRange as RdpDateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DATE_RANGE_PRESETS,
  detectPreset,
  formatDateRange,
  getDateRangePreset,
  type DateRangePreset,
} from "@/lib/date-utils";
import type { DateRange } from "@/types/common.types";

export interface DateRangeFilterProps {
  value?: DateRange | null;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
  align?: "start" | "center" | "end";
  showPresets?: boolean;
  numberOfMonths?: number;
}

/** Date range picker with common presets (today, 7d, 30d, this month…). */
export function DateRangeFilter({
  value,
  onChange,
  placeholder = "Filter by date",
  className,
  align = "start",
  showPresets = true,
  numberOfMonths = 2,
}: DateRangeFilterProps) {
  const [open, setOpen] = React.useState(false);
  const preset = detectPreset(value ?? undefined);

  const handleSelect = (range: RdpDateRange | undefined) => {
    onChange(range?.from ? { from: range.from, to: range.to } : undefined);
    if (range?.from && range.to) setOpen(false);
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn("justify-start px-3 font-normal", !value?.from && !value?.to && "text-muted-foreground")}
          >
            <CalendarIcon className="text-muted-foreground size-4" />
            <span className="hidden sm:inline">{formatDateRange(value)}</span>
            <span className="sm:hidden">{placeholder}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="flex w-auto flex-col gap-3 p-3" align={align}>
          {showPresets && (
            <div className="flex flex-wrap gap-1">
              {DATE_RANGE_PRESETS.map((item) => (
                <Button
                  key={item.value}
                  type="button"
                  size="sm"
                  variant={preset === item.value ? "default" : "secondary"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    onChange(getDateRangePreset(item.value));
                    setOpen(false);
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          )}
          <Calendar
            mode="range"
            selected={value?.from ? { from: value.from, to: value.to } : undefined}
            onSelect={handleSelect}
            numberOfMonths={numberOfMonths}
            defaultMonth={value?.from ?? new Date()}
          />
          <div className="flex items-center justify-end gap-2 border-t pt-3">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                onChange(undefined);
                setOpen(false);
              }}
            >
              <X className="size-3.5" />
              Clear
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export type { DateRangePreset };
