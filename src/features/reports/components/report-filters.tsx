"use client";

import { Input } from "@/components/ui/input";
import { Filter, RotateCcw } from "lucide-react";

import { DELIVERY_STATUS_LABELS, VERIFICATION_STATUS_LABELS, ADJUSTMENT_STATUS_LABELS, DAMAGED_STATUS_LABELS, optionsFromLabels, type ReportType } from "@/lib/constants";
import type { DateRange } from "@/types/common.types";
import type { ReportParams } from "@/features/reports/types/report.types";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface ReportFiltersValue {
  range: DateRange | undefined;
  bonusOnly?: boolean;
  status: string;
  search?: string;
  direction?: "IN" | "OUT";
  reference?: string;
  store?: string;
  product?: string;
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
      return optionsFromLabels(DELIVERY_STATUS_LABELS).filter(({ value }) => ["in_transit", "delivered", "failed"].includes(value));
    case "transfers":
      return [
        { value: "dispatched", label: "Dispatched" },
        { value: "partially_received", label: "Partially Received" },
        { value: "partially_completed", label: "Partially Completed" },
        { value: "completed", label: "Completed" },
      ];
    case "stock_out":
      return [{ value: "partially_completed", label: "Partially Completed" }, { value: "completed", label: "Completed" }];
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

  const patch = (next: Partial<ReportFiltersValue>) => {
    onChange({ ...value, ...next });
  };

  const handleApply = () => {
    onApply();
  };

  const handleReset = () => {
    onChange({ range: undefined, status: "all" });
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-3">
        {type === "transfers" ? <>
          <Select value={value.direction ?? "all"} onValueChange={direction => patch({ direction: direction === "IN" || direction === "OUT" ? direction : undefined })}>
            <SelectTrigger  className="w-40" aria-label="Transfer type"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All transfers</SelectItem><SelectItem value="IN">Transfer In</SelectItem><SelectItem value="OUT">Transfer Out</SelectItem></SelectContent>
          </Select>
          {([["product", "Product name"]] as const).map(([key, label]) =>
            <Input key={key} aria-label={label} placeholder={label} className="h-9 w-44" value={value[key] ?? ""} onChange={event => patch({ [key]: event.target.value })} />)}
        </> : <Input aria-label="Search report" placeholder="Search report" className="h-9 w-48" value={value.search ?? ""} onChange={(event) => patch({ search: event.target.value })} />}
        {type === "stock_out" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value.bonusOnly} onChange={event => patch({ bonusOnly: event.target.checked })} /> Bonus orders only</label>}
        {dated && <DateRangeFilter value={value.range} onChange={(range) => patch({ range })} placeholder="All time" />}
        {statuses && (
          <Select value={value.status} onValueChange={(status) => patch({ status })}>
            <SelectTrigger  className="w-40" aria-label="Filter by status">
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
        <Button type="button"  variant="outline" onClick={handleReset}>
          <RotateCcw className="size-4" />
          Reset
        </Button>
        <Button type="button"  onClick={handleApply}>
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
    bonusOnly: value.bonusOnly,
    direction: value.direction,
    reference: value.reference?.trim() || undefined,
    store: value.store?.trim() || undefined,
    product: value.product?.trim() || undefined,
    search: value.search?.trim() || undefined,
    status: value.status !== "all" ? value.status : undefined,
  };
}
