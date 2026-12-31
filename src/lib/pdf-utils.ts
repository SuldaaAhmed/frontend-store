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

  // Clean report canvas and premium navy title band.
  rect(0, 0, width, height, "#FFFFFF");
  rect(margin, margin, contentWidth, 17, dailyStockNavy);
  rect(margin, margin + 16.5, contentWidth, 0.5, "#1A96C8");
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
    rect(x, 27, cardWidth, 0.55, color);
    font(8.5, true);
    text(label, x + 4, 30.5, "#53677B");
    font(14, true);
    text(formatQuantity(value), x + cardWidth - 4, 35, color, "right");
  });

  font(11, true);
  text("Stock Movement Details", margin, 42, dailyStockNavy);
  font(8.5);
  text("Product-by-product quantity breakdown", margin, 46, "#53677B");
  rect(margin, tableTop, contentWidth, tableHeaderHeight, dailyStockNavy);
  rect(margin, tableTop + tableHeaderHeight - 0.35, contentWidth, 0.35, "#1A96C8");
  font(8.5, true);
  columns.forEach((heading, index) => text(
    heading, index === 0 ? margin + cellInset : columnRight[index] - cellInset,
    tableTop + tableHeaderHeight / 2, "#FFFFFF", index === 0 ? "left" : "right",
  ));

  let y = tableTop + tableHeaderHeight;
  const { size, lineHeight, padding, measuredRows } = layout;
  measuredRows.forEach((row, index) => {
    const isTotal = index === rows.length;
    rect(margin, y, contentWidth, row.height, isTotal ? "#E8F0F7" : index % 2 ? "#F5F8FB" : "#FFFFFF");
    rect(margin, y + row.height - 0.15, contentWidth, 0.15, isTotal ? "#C5D4E2" : "#E8EDF2");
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
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const headerTop = 9;
  const headerHeight = options.meta?.length ? 27 : 23;
  const cursorY = headerTop + headerHeight + 8;

  // Premium navy report header. Content and metadata remain unchanged.
  doc.setFillColor(18, 61, 99);
  doc.roundedRect(margin, headerTop, pageWidth - margin * 2, headerHeight, 2, 2, "F");
  doc.setFillColor(26, 150, 200);
  doc.rect(margin, headerTop + headerHeight - 1, pageWidth - margin * 2, 1, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(options.title, options.meta?.length ? pageWidth * 0.55 : pageWidth - margin * 2 - 10);
  doc.text(titleLines, margin + 5, headerTop + 8);

  if (options.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(220, 235, 250);
    doc.text(options.subtitle, margin + 5, headerTop + headerHeight - 5);
  }

  if (options.meta?.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(230, 239, 247);
    const lines = options.meta.map((item) => `${item.label}: ${item.value}`);
    doc.text(lines, pageWidth - margin - 5, headerTop + 7, { align: "right" });
  }

  doc.setTextColor(38, 56, 74);
  const head: RowInput[] = [options.columns.map((column) => column.header)];
  const body: RowInput[] = options.rows.map((row) =>
    options.columns.map((column) => cellText(column, row)),
  );

  autoTable(doc, {
    startY: cursorY,
    head,
    body,
    margin: { left: margin, right: margin, top: margin, bottom: margin + 8 },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      textColor: [38, 56, 74],
      cellPadding: { top: 3, right: 3, bottom: 3, left: 3 },
      overflow: "linebreak",
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
      valign: "middle",
    },
    headStyles: {
      fillColor: [18, 61, 99],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
      cellPadding: { top: 3.5, right: 3, bottom: 3.5, left: 3 },
      lineColor: [18, 61, 99],
    },
    alternateRowStyles: { fillColor: [245, 248, 251] },
    columnStyles: Object.fromEntries(
      options.columns.map((column, index) => [index, { halign: column.align ?? "left" }]),
    ),
    didDrawPage: () => {
      // Subtle footer divider and consistent page information.
      doc.setDrawColor(212, 222, 232);
      doc.setLineWidth(0.25);
      doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(83, 103, 123);
      doc.text(
        `${APP_NAME}  ·  Generated ${formatDateTime(new Date())}`,
        margin,
        pageHeight - 6,
      );
      doc.text(
        `Page ${doc.getCurrentPageInfo().pageNumber}`,
        pageWidth - margin,
        pageHeight - 6,
        { align: "right" },
      );
    },
  });

  // Keep the existing summary values, presented in a distinct light panel.
  if (options.summary?.length) {
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
    const panelHeight = options.summary.length * 6 + 8;
    const panelY = Math.min(finalY - 3, pageHeight - margin - panelHeight - 4);

    doc.setFillColor(239, 244, 250);
    doc.setDrawColor(220, 230, 239);
    doc.roundedRect(pageWidth - margin - 88, panelY, 88, panelHeight, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(18, 61, 99);
    doc.text("Summary", pageWidth - margin - 82, panelY + 5);

    let y = panelY + 11;
    for (const item of options.summary) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(83, 103, 123);
      doc.text(item.label, pageWidth - margin - 82, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(18, 61, 99);
      doc.text(item.value, pageWidth - margin - 6, y, { align: "right" });
      y += 6;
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