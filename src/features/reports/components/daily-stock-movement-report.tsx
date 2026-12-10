"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { ReportTable, reportCellText } from "@/features/reports/components/report-table";
import { reportColumnsToExport, type ReportColumn } from "@/features/reports/types/report.types";
import { useApiQuery } from "@/hooks/use-api";
import { formatNumber } from "@/lib/formatters";
import { PERMISSIONS } from "@/lib/permissions";
import { renderDailyStockPage, type DailyStockPrintRow } from "@/lib/pdf-utils";
import { useAuth } from "@/providers/auth-provider";
import { reportsService } from "@/services/reports.service";

const title = "Daily stock movement report";
const pageSize = 50;
const overflowWarning = "The selected products cannot fit legibly on one A4 landscape page. Select fewer products to export PDF or PNG, or to print. CSV keeps the full selection.";

const columns: ReportColumn[] = [
  { key: "date", label: "Date", format: "date" },
  { key: "product", label: "Product Name" },
  { key: "openingBalance", label: "Opening Balance", format: "number", align: "right" },
  { key: "received", label: "Received", format: "number", align: "right" },
  { key: "stockOut", label: "Stock Out", format: "number", align: "right" },
  { key: "closingBalance", label: "Closing Balance", format: "number", align: "right" },
];

const exportColumns = reportColumnsToExport(columns).map((column, index) => ({
  ...column,
  format: (value: unknown) => reportCellText(value, columns[index].format),
}));

type Period = { startDate: string; endDate: string };
type DateMode = "today" | "yesterday" | "custom" | "range";

function utcDay(offset = 0): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function DailyStockMovementReport() {
  const canExport = useAuth().hasPermission(PERMISSIONS.REPORT_EXPORT);
  const [mode, setMode] = useState<DateMode>("today");
  const [period, setPeriod] = useState<Period>(() => {
    const today = utcDay();
    return { startDate: today, endDate: today };
  });
  const [draft, setDraft] = useState(period);
  const [search, setSearch] = useState("");
  const [included, setIncluded] = useState<Set<string> | null>(null);
  const [page, setPage] = useState(1);

  const { data, error, isLoading, refetch } = useApiQuery(
    ["reports", "daily-stock-movement", period],
    () => reportsService.dailyStockMovement(period.startDate, period.endDate),
  );

  const products = useMemo(() => data?.products ?? [], [data]);
  const matches = products.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));
  const selected = useMemo(() => products.filter(({ id }) => included === null || included.has(id)), [products, included]);
  const rows = selected.flatMap(({ name, days }) =>
    days.map((day) => ({ ...day, product: name }))
  ).sort((a, b) => a.date.localeCompare(b.date));
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const periodLabel = period.startDate === period.endDate ? period.startDate : period.startDate + " to " + period.endDate;

  const printInput = useMemo(() => {
    if (!selected.length) return null;
    const printRows = selected.map(({ name, days }): DailyStockPrintRow => ({
      product: name,
      openingBalance: days[0].openingBalance,
      received: days.reduce((total, day) => total + day.received, 0),
      stockOut: days.reduce((total, day) => total + day.stockOut, 0),
      closingBalance: days[days.length - 1].closingBalance,
    }));
    const totals = printRows.reduce((total, row) => ({
      product: total.product,
      openingBalance: total.openingBalance + row.openingBalance,
      received: total.received + row.received,
      stockOut: total.stockOut + row.stockOut,
      closingBalance: total.closingBalance + row.closingBalance,
    }), { product: "Total", openingBalance: 0, received: 0, stockOut: 0, closingBalance: 0 });
    return { periodLabel, printRows, totals };
  }, [selected, periodLabel]);
  const [preparedPage, setPreparedPage] = useState<{
    input: typeof printInput;
    image: string | null;
    warning?: string;
  }>();

  useEffect(() => {
    if (!printInput) return;
    const frame = requestAnimationFrame(() => {
      try {
        const image = renderDailyStockPage(printInput.periodLabel, printInput.printRows, printInput.totals, formatNumber);
        setPreparedPage({ input: printInput, image, warning: image ? undefined : overflowWarning });
      } catch {
        setPreparedPage({ input: printInput, image: null, warning: "Could not prepare the Daily Stock page. Refresh the report and try again." });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [printInput]);
  const dailyStockPage = preparedPage && preparedPage.input === printInput ? preparedPage : { image: null };

  function changeMode(next: DateMode) {
    setMode(next);
    if (next === "today" || next === "yesterday") {
      const date = utcDay(next === "today" ? 0 : -1);
      const newPeriod = { startDate: date, endDate: date };
      setDraft(newPeriod);
      setPeriod(newPeriod);
      setPage(1);
    }
  }

  function applyDates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPeriod(mode === "custom" ? { ...draft, endDate: draft.startDate } : draft);
    setPage(1);
  }

  function toggleProduct(id: string, checked: boolean) {
    setIncluded((previous) => {
      const next = new Set(previous ?? products.map((product) => product.id));
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    setPage(1);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title={title} backHref="/reports" backLabel="All reports" />
      <Card className="print:hidden">
        <CardContent className="space-y-5">
          <section aria-label="Report dates" className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {([
                ["today", "Today"], ["yesterday", "Yesterday"],
                ["custom", "Custom date"], ["range", "Date range"],
              ] as const).map(([value, label]) => (
                <Button key={value} type="button" size="sm" aria-pressed={mode === value}
                  variant={mode === value ? "default" : "outline"} onClick={() => changeMode(value)}>
                  {label}
                </Button>
              ))}
            </div>
            {(mode === "custom" || mode === "range") && (
              <form onSubmit={applyDates} className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-[1_1_9rem] space-y-1 text-sm">
                  <span>{mode === "custom" ? "Report date" : "Start date"}</span>
                  <Input type="date" required value={draft.startDate}
                    onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} />
                </label>
                {mode === "range" && (
                  <label className="min-w-0 flex-[1_1_9rem] space-y-1 text-sm">
                    <span>End date</span>
                    <Input type="date" required min={draft.startDate} value={draft.endDate}
                      onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} />
                  </label>
                )}
                <Button type="submit" variant="outline">Apply dates</Button>
              </form>
            )}
          </section>
          <section aria-label="Product selection" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput value={search} onChange={setSearch} ariaLabel="Search products" placeholder="Search products" />
              <Button type="button" size="sm" variant="outline" disabled={!products.length}
                onClick={() => { setIncluded(null); setPage(1); }}>Select All</Button>
              <Button type="button" size="sm" variant="outline" disabled={!selected.length}
                onClick={() => { setIncluded(new Set()); setPage(1); }}>Clear All</Button>
              <span className="text-muted-foreground text-sm" aria-live="polite">
                {data ? selected.length + " of " + products.length + " products selected" : "Loading products"}
              </span>
            </div>
            {matches.length > 0 ? (
              <div className="grid max-h-52 gap-1 overflow-y-auto rounded-md border p-2 sm:grid-cols-2 xl:grid-cols-3">
                {matches.map(({ id, name }) => (
                  <label key={id} className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded-sm p-2 text-sm">
                    <Checkbox checked={included === null || included.has(id)}
                      onCheckedChange={(checked) => toggleProduct(id, checked === true)} />
                    <span className="min-w-0 wrap-anywhere">{name}</span>
                  </label>
                ))}
              </div>
            ) : data && (
              <p className="text-muted-foreground text-sm">{products.length ? "No products match your search." : "No active products."}</p>
            )}
          </section>
        </CardContent>
      </Card>

      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : (
        <PdfPreview title={title} fileName="daily-stock-movement"
          subtitle="Daily balances use UTC report dates."
          meta={[{ label: "Period", value: periodLabel }]}
          dailyStockPage={{ ...dailyStockPage, pngFileName: `daily-stock-${periodLabel.replaceAll(" ", "-")}.png` }}
          rows={rows} columns={canExport ? exportColumns : undefined}>
          <ReportTable className="print:hidden" columns={columns} isLoading={isLoading}
            rows={rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
            emptyText={products.length ? "Select products to include them in the report." : "No active products."} />
          <Pagination className="print:hidden" page={currentPage} totalPages={totalPages}
            total={rows.length} limit={pageSize} onPageChange={setPage} itemName="rows" />
        </PdfPreview>
      )}
    </div>
  );
}
