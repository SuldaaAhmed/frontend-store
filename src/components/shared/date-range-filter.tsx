"use client";

import * as React from "react";
import { CalendarIcon, X } from "lucide-react";
import { type DateRange as RdpDateRange } from "react-day-picker";

import { useIsMobile } from "@/hooks/use-mobile";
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
  const compact = useIsMobile(640);
  const preset = detectPreset(value ?? undefined);

  const handleSelect = (range: RdpDateRange | undefined) => {
    onChange(range?.from ? { from: range.from, to: range.to } : undefined);
    if (range?.from && range.to) setOpen(false);
  };

  return (
    <div className={cn("flex min-w-0 max-w-full items-center gap-1", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn("min-w-0 max-w-full justify-start px-3 font-normal", !value?.from && !value?.to && "text-muted-foreground")}
          >
            <CalendarIcon className="text-muted-foreground size-4" />
            <span className="hidden truncate sm:inline">{formatDateRange(value)}</span>
            <span className="truncate sm:hidden">{value?.from ? formatDateRange(value) : placeholder}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="flex w-auto min-w-0 flex-col gap-3 p-2 sm:p-3" align={align}>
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
            numberOfMonths={compact ? 1 : numberOfMonths}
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
