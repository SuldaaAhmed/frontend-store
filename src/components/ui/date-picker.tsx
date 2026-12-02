"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, XIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { cn } from "@/lib/utils";
import { DATE_FORMAT } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface DatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  disabledDays?: Matcher | Matcher[];
  id?: string;
  className?: string;
  /** Calendar caption layout: `label` (month + year) or `dropdown`. */
  captionLayout?: "label" | "dropdown";
  "aria-invalid"?: boolean;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  disabledDays,
  id,
  className,
  captionLayout = "label",
  ...props
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const selected = value ?? undefined;

  return (
    <div className={cn("relative flex w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={props["aria-invalid"]}
            className={cn(
              "w-full justify-start px-3 font-normal",
              !selected && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="text-muted-foreground size-4" />
            {selected ? format(selected, DATE_FORMAT) : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout={captionLayout}
            selected={selected}
            defaultMonth={selected}
            onSelect={(date) => {
              onChange?.(date);
              setOpen(false);
            }}
            disabled={disabledDays}
          />
        </PopoverContent>
      </Popover>
      {selected && !disabled && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={() => onChange?.(undefined)}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 cursor-pointer"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}
