"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  DayPicker,
  getDefaultClassNames,
  type ClassNames,
  type DayPickerProps,
} from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = DayPickerProps & {
  buttonVariant?: "default" | "outline" | "ghost" | "secondary";
};

const dayButtonClass = cn(
  buttonVariants({ variant: "ghost" }),
  "size-full w-full rounded-none font-normal normal-case text-sm tabular-nums",
  "data-selected-single:bg-primary data-selected-single:text-primary-foreground data-selected-single:hover:bg-primary",
  "data-range-middle:rounded-none data-range-middle:bg-accent data-range-middle:text-accent-foreground",
  "hover:bg-accent hover:text-accent-foreground",
  "aria-selected:opacity-100",
);

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames();

  const mergedClassNames = {
    root: cn("w-fit max-w-full", defaultClassNames.root),
    months: cn("flex gap-4 flex-col sm:flex-row relative", defaultClassNames.months),
    month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
    month_caption: cn("flex justify-center pt-1 relative items-center w-full", defaultClassNames.month_caption),
    caption_label: cn("text-sm font-medium select-none", defaultClassNames.caption_label),
    nav: cn("absolute items-center flex w-full justify-between gap-1 inset-x-0 top-0", defaultClassNames.nav),
    button_previous: cn(
      buttonVariants({ variant: buttonVariant }),
      "size-8 text-muted-foreground/80 hover:text-foreground select-none p-0 disabled:pointer-events-none disabled:opacity-50",
      defaultClassNames.button_previous,
    ),
    button_next: cn(
      buttonVariants({ variant: buttonVariant }),
      "size-8 text-muted-foreground/80 hover:text-foreground select-none p-0 disabled:pointer-events-none disabled:opacity-50",
      defaultClassNames.button_next,
    ),
    month_grid: cn("w-full border-collapse relative", defaultClassNames.month_grid),
    weekdays: cn("flex flex-row", defaultClassNames.weekdays),
    weekday: cn(
      "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none",
      defaultClassNames.weekday,
    ),
    week: cn("flex w-full mt-2", defaultClassNames.week),
    day: cn(
      "relative w-full text-center aspect-square p-0 text-sm [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md select-none group/day",
      defaultClassNames.day,
    ),
    range_start: cn("rounded-l-md bg-accent", defaultClassNames.range_start),
    range_middle: cn("rounded-none bg-accent", defaultClassNames.range_middle),
    range_end: cn("rounded-r-md bg-accent", defaultClassNames.range_end),
    today: cn("bg-accent text-accent-foreground rounded-md", defaultClassNames.today),
    outside: cn(
      "day-outside text-muted-foreground aria-selected:text-muted-foreground",
      defaultClassNames.outside,
    ),
    disabled: cn("text-muted-foreground opacity-50", defaultClassNames.disabled),
    hidden: cn("invisible flex", defaultClassNames.hidden),
    week_number: cn("text-[0.8rem] text-muted-foreground select-none", defaultClassNames.week_number),
    ...classNames,
  } as ClassNames;

  const mergedComponents: DayPickerProps["components"] = {
    Root: ({ className: rootClassName, rootRef, ...rootProps }) => (
      <div
        ref={rootRef}
        data-slot="calendar"
        className={cn("p-3", rootClassName)}
        {...rootProps}
      />
    ),
    Chevron: ({ orientation, ...chevronProps }) =>
      orientation === "left" ? (
        <ChevronLeft className="size-4" {...chevronProps} />
      ) : (
        <ChevronRight className="size-4" {...chevronProps} />
      ),
    DayButton: (dayButtonProps) => (
      <button type="button" data-slot="day-button" className={dayButtonClass} {...dayButtonProps} />
    ),
    WeekNumber: ({ children, ...weekNumberProps }) => (
      <td {...weekNumberProps}>
        <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
      </td>
    ),
    ...components,
  };

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("bg-background group/calendar in-[.dark]:text-foreground", className)}
      captionLayout={captionLayout}
      formatters={{
        formatMonthCaption: (date) =>
          date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        formatWeekdayName: (date) =>
          date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
        ...formatters,
      }}
      classNames={mergedClassNames}
      components={mergedComponents}
      {...props}
    />
  );
}

export { Calendar };
