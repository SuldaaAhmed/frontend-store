"use client";

import * as React from "react";
import { Filter, RotateCcw } from "lucide-react";

import { DELIVERY_STATUS_LABELS, MOVEMENT_STATUS_LABELS, VERIFICATION_STATUS_LABELS, ADJUSTMENT_STATUS_LABELS, DAMAGED_STATUS_LABELS, optionsFromLabels, type ReportType } from "@/lib/constants";
import type { DateRange } from "@/types/common.types";
import type { ReportParams } from "@/features/reports/types/report.types";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface ReportFiltersValue {
  range: DateRange | undefined;
  status: string;
}

export interface ReportFiltersProps {
  type: ReportType;
  value: ReportFiltersValue;
  onChange: (value: ReportFiltersValue) => void;
  /** Apply the filters (re-run the report). */
  onApply: () => void;
  className?: string;
}

/** Which status vocabulary a report can be filtered by (undefined = no status filter). */
function statusOptionsFor(type: ReportType) {
  switch (type) {
    case "deliveries":
      return optionsFromLabels(DELIVERY_STATUS_LABELS);
    case "stock_in":
    case "stock_out":
      return optionsFromLabels(MOVEMENT_STATUS_LABELS);
    case "verification":
      return optionsFromLabels(VERIFICATION_STATUS_LABELS);
    case "adjustments":
      return optionsFromLabels(ADJUSTMENT_STATUS_LABELS);
    case "damaged_products":
      return optionsFromLabels(DAMAGED_STATUS_LABELS);
    default:
      return undefined;
  }
}

/** Reports don't need a date range (snapshot of current state). */
const UNDATED: ReportType[] = ["inventory"];

/** Date range + status filter bar shared by every report page. */
export function ReportFilters({ type, value, onChange, onApply, className }: ReportFiltersProps) {
  const statuses = statusOptionsFor(type);
  const dated = !UNDATED.includes(type);
  const dirty = React.useRef(false);

  const patch = (next: Partial<ReportFiltersValue>) => {
    dirty.current = true;
    onChange({ ...value, ...next });
  };

  const handleApply = () => {
    dirty.current = false;
    onApply();
  };

  const handleReset = () => {
    dirty.current = true;
    onChange({ range: undefined, status: "all" });
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        {dated && <DateRangeFilter value={value.range} onChange={(range) => patch({ range })} placeholder="All time" />}
        {statuses && (
          <Select value={value.status} onValueChange={(status) => patch({ status })}>
            <SelectTrigger size="sm" className="w-40" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statuses.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button type="button" size="sm" variant="outline" onClick={handleReset}>
          <RotateCcw className="size-4" />
          Reset
        </Button>
        <Button type="button" size="sm" onClick={handleApply}>
          <Filter className="size-4" />
          Run report
        </Button>
      </div>
    </div>
  );
}

/** Convert the filter state to API params. */
export function toReportParams(value: ReportFiltersValue): ReportParams {
  return {
    from: value.range?.from ? new Date(value.range.from).toISOString() : undefined,
    to: value.range?.to ? new Date(new Date(value.range.to).setHours(23, 59, 59, 999)).toISOString() : undefined,
    status: value.status !== "all" ? value.status : undefined,
  };
}
