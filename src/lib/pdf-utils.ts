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

export interface DailyStockPrintRow {
  product: string;
  openingBalance: number;
  received: number;
  stockOut: number;
  closingBalance: number;
}

const landscapeA4 = { width: 297, height: 210 };
const dailyStockNavy = "#123D63";

/** Draws the same full-size page used by the PDF download and browser print. */
export function renderDailyStockPage(
  period: string,
  rows: DailyStockPrintRow[],
  totals: DailyStockPrintRow,
  formatQuantity: (quantity: number) => string,
): string | null {
  const canvas = document.createElement("canvas");
  const { width, height } = landscapeA4;
  const pixelsPerMm = 300 / 25.4;
  canvas.width = Math.round(width * pixelsPerMm);
  canvas.height = Math.round(height * pixelsPerMm);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("The browser could not prepare the Daily Stock page.");
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.textBaseline = "middle";

  const margin = 8;
  const contentWidth = width - margin * 2;
  const columnWidths = [111, 46, 39, 39, 46];
  const columnRight = columnWidths.map((_, index) =>
    margin + columnWidths.slice(0, index + 1).reduce((sum, size) => sum + size, 0),
  );
  const columns = ["Product Name", "Opening Balance", "Received", "Stock Out", "Closing Balance"];
  const cellInset = 3;
  const tableTop = 49;
  const tableHeaderHeight = 6;
  const maxTableBottom = 191;
  const compact = { size: 8, lineHeight: 3.4, padding: 0.5 };
  if ((rows.length + 1) * (compact.lineHeight + compact.padding * 2) > maxTableBottom - tableTop - tableHeaderHeight) {
    return null;
  }
  const quantityColors = ["#26384A", "#167444", "#AD2631", dailyStockNavy];
  const formattedRows = [...rows, totals].map((row) => ({
    product: row.product,
    quantities: [row.openingBalance, row.received, row.stockOut, row.closingBalance].map(formatQuantity),
  }));
  const font = (points: number, bold = false) => {
    ctx.font = `${bold ? "bold " : ""}${points * 25.4 / 72}px Arial, sans-serif`;
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const text = (value: string, x: number, y: number, color: string, align: CanvasTextAlign = "left") => {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };
  const productWidth = columnWidths[0] - cellInset * 2;
  const graphemes = new Intl.Segmenter();
  const wrapProduct = (name: string): string[] => {
    const lines: string[] = [];
    let line = "";
    for (const word of name.trim().split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (ctx.measureText(next).width <= productWidth) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const { segment } of graphemes.segment(word)) {
        if (line && ctx.measureText(line + segment).width > productWidth) {
          lines.push(line);
          line = "";
        }
        line += segment;
      }
    }
    return [...lines, line];
  };

  // Measure wrapped names and formatted quantities before drawing any rows.
  const densities = [
    { size: 10, lineHeight: 4.6, padding: 1.9 },
    { size: 9, lineHeight: 4, padding: 1.25 },
    compact,
  ];
  let layout;
  for (const { size, lineHeight, padding } of densities) {
    const measuredRows = formattedRows.map(({ product, quantities }, index) => {
      font(size, index === rows.length);
      const lines = wrapProduct(product);
      const quantitiesFit = quantities.every((value, column) => {
        font(size, column === 3 || index === rows.length);
        return ctx.measureText(value).width <= columnWidths[column + 1] - cellInset * 2;
      });
      return { lines, quantities, quantitiesFit, height: lines.length * lineHeight + padding * 2 };
    });
    if (measuredRows.every((row) => row.quantitiesFit) &&
      tableTop + tableHeaderHeight + measuredRows.reduce((sum, row) => sum + row.height, 0) <= maxTableBottom) {
      layout = { size, lineHeight, padding, measuredRows };
      break;
    }
  }

  if (!layout) return null;

  rect(0, 0, width, height, "#FFFFFF");
  rect(margin, margin, contentWidth, 17, dailyStockNavy);
  font(19, true);
  text("Daily Stock", margin + 4, 14, "#FFFFFF");
  font(9);
  text("Stock movement by product", margin + 4, 21, "#DCEBFA");
  font(11, true);
  text(period, width - margin - 4, 16.5, "#FFFFFF", "right");

  const cards = [
    { label: "Total Products", value: rows.length, fill: "#EFF4FA", color: dailyStockNavy },
    { label: "Total Received", value: totals.received, fill: "#EAF7EF", color: quantityColors[1] },
    { label: "Total Stock Out", value: totals.stockOut, fill: "#FCEEEE", color: quantityColors[2] },
  ];
  const cardGap = 3;
  const cardWidth = (contentWidth - 2 * cardGap) / cards.length;
  cards.forEach(({ label, value, fill, color }, index) => {
    const x = margin + index * (cardWidth + cardGap);
    rect(x, 27, cardWidth, 11, fill);
    font(9, true);
    text(label, x + 4, 32.5, color);
    font(14, true);
    text(formatQuantity(value), x + cardWidth - 4, 32.5, color, "right");
  });

  font(11, true);
  text("Stock Movement Details", margin, 42, dailyStockNavy);
  font(8.5);
  text("Product-by-product quantity breakdown", margin, 46, "#53677B");
  rect(margin, tableTop, contentWidth, tableHeaderHeight, dailyStockNavy);
  font(8.5, true);
  columns.forEach((heading, index) => text(
    heading, index === 0 ? margin + cellInset : columnRight[index] - cellInset,
    tableTop + tableHeaderHeight / 2, "#FFFFFF", index === 0 ? "left" : "right",
  ));

  let y = tableTop + tableHeaderHeight;
  const { size, lineHeight, padding, measuredRows } = layout;
  measuredRows.forEach((row, index) => {
    const isTotal = index === rows.length;
    rect(margin, y, contentWidth, row.height, isTotal ? "#E5EDF5" : index % 2 ? "#F4F6F8" : "#FFFFFF");
    font(size, isTotal);
    row.lines.forEach((line, lineIndex) => text(
      line, margin + cellInset, y + padding + (lineIndex + 0.5) * lineHeight, quantityColors[0],
    ));
    row.quantities.forEach((value, column) => {
      font(size, isTotal || column === 3);
      text(value, columnRight[column + 1] - cellInset, y + row.height / 2, quantityColors[column], "right");
    });
    y += row.height;
  });

  rect(margin, 196, contentWidth, 0.25, "#D4DEE8");
  font(8.5);
  text("Daily Stock", margin, 200, "#53677B");
  text("Page 1 of 1", width - margin, 200, "#53677B", "right");
  return canvas.toDataURL("image/png");
}

export function exportDailyStockPdf(image: string): void {
  const doc = new jsPDF({ orientation: "landscape", format: "a4", compress: true });
  doc.setProperties({ title: "Daily Stock" });
  doc.addImage(image, "PNG", 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
  doc.save(`daily-stock-${stamp()}.pdf`);
}

export function exportDailyStockPng(image: string, fileName: string): void {
  const prefix = "data:image/png;base64,";
  if (!image.startsWith(prefix) || image.length === prefix.length) {
    throw new Error("The Daily Stock image could not be prepared.");
  }
  const bytes = Uint8Array.from(atob(image.slice(prefix.length)), (character) => character.charCodeAt(0));
  downloadBlob(new Blob([bytes], { type: "image/png" }), fileName);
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
