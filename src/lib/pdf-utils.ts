import { jsPDF } from "jspdf";
import autoTable, { type RowInput } from "jspdf-autotable";

import { APP_NAME } from "@/lib/constants";
import { formatDateTime } from "@/lib/date-utils";

export type ExportAlign = "left" | "right" | "center";

export interface ExportColumn {
  key: string;
  header: string;
  align?: ExportAlign;
  /** Optional formatter applied to the raw cell value. */
  format?: (value: unknown, row: Record<string, unknown>) => string;
}

export interface ExportMeta {
  label: string;
  value: string;
}

export interface ExportTableOptions {
  title: string;
  subtitle?: string;
  meta?: ExportMeta[];
  columns: ExportColumn[];
  rows: Record<string, unknown>[];
  summary?: ExportMeta[];
  fileName?: string;
  orientation?: "portrait" | "landscape";
}

function cellText(column: ExportColumn, row: Record<string, unknown>): string {
  const raw = row[column.key];
  if (column.format) return column.format(raw, row);
  if (raw === null || raw === undefined) return "—";
  if (typeof raw === "boolean") return raw ? "Yes" : "No";
  if (typeof raw === "object") return JSON.stringify(raw);
  return String(raw);
}

function safeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stamp(): string {
  return new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
}

/** Renders a titled table to a downloadable PDF document. */
export function exportTableToPdf(options: ExportTableOptions): void {
  const doc = new jsPDF({
    orientation: options.orientation ?? "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;
  let cursorY = margin + 4;

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(options.title, margin, cursorY);
  cursorY += 6;

  if (options.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(options.subtitle, margin, cursorY);
    cursorY += 5;
  }

  // Meta block (right aligned)
  if (options.meta?.length) {
    doc.setFontSize(8.5);
    doc.setTextColor(120);
    const lines = options.meta.map((m) => `${m.label}: ${m.value}`);
    const textHeight = doc.getTextDimensions(lines.join("\n")).h;
    doc.text(lines.reverse(), pageWidth - margin, margin + 4, { align: "right" });
    cursorY = Math.max(cursorY, margin + 4 + textHeight);
  }

  doc.setTextColor(0);
  cursorY += 2;

  const head: RowInput[] = [options.columns.map((c) => c.header)];
  const body: RowInput[] = options.rows.map((row) => options.columns.map((c) => cellText(c, row)));

  autoTable(doc, {
    startY: cursorY,
    head,
    body,
    margin: { left: margin, right: margin, top: margin, bottom: margin + 6 },
    styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2, overflow: "linebreak" },
    headStyles: { fillColor: [15, 118, 110], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 247] },
    columnStyles: Object.fromEntries(
      options.columns.map((c, i) => [i, { halign: c.align ?? "left" }]),
    ),
    didDrawPage: () => {
      const pageCount = doc.getNumberOfPages();
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(130);
      doc.text(
        `${APP_NAME} · Generated ${formatDateTime(new Date())} · Page ${pageCount}`,
        margin,
        pageHeight - 6,
      );
    },
  });

  // Summary block
  if (options.summary?.length) {
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    let y = finalY;
    for (const item of options.summary) {
      doc.text(item.label, pageWidth - margin - 60, y, { align: "right" });
      doc.text(item.value, pageWidth - margin, y, { align: "right" });
      y += 5;
    }
  }

  const fileName = `${safeFileName(options.fileName ?? options.title)}-${stamp()}.pdf`;
  doc.save(fileName);
}

/** Serialises the same table to CSV (Excel-compatible quoting). */
export function exportTableToCsv(options: ExportTableOptions): void {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const header = options.columns.map((c) => escape(c.header)).join(",");
  const lines = options.rows.map((row) =>
    options.columns.map((c) => escape(cellText(c, row))).join(","),
  );
  let csv = [header, ...lines].join("\n");
  if (options.summary?.length) {
    csv += "\n\n" + options.summary.map((s) => `${escape(s.label)},${escape(s.value)}`).join("\n");
  }
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `${safeFileName(options.fileName ?? options.title)}-${stamp()}.csv`);
}

export function downloadBlob(blob: Blob, fileName: string): void {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Triggers the browser print dialog (print stylesheet isolates `#print-area`). */
export function printDocument(): void {
  if (typeof window === "undefined") return;
  window.print();
}
