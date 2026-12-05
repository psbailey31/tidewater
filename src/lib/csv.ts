import { isValidElement } from "react";
import type { DataColumn } from "./navigation";

const cell = (v: unknown) => {
  if (v === null || v === undefined) return "";
  const t = v instanceof Date ? v.toISOString() : String(v);
  return /[",\n\r]/.test(t) || /^\s|\s$/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** Rows as CSV text, using each column's exportValue, then sort, then render() when it is plain text. */
export function toCSV<R>(rows: R[], columns: Pick<DataColumn<R>, "key" | "header" | "render" | "sort" | "exportValue">[]) {
  const value = (c: (typeof columns)[number], r: R) => {
    if (c.exportValue) return c.exportValue(r);
    if (c.sort) return c.sort(r);
    const out = c.render(r);
    return isValidElement(out) ? "" : (out as unknown);
  };
  const lines = [columns.map((c) => cell(c.header)).join(","), ...rows.map((r) => columns.map((c) => cell(value(c, r))).join(","))];
  return lines.join("\r\n");
}

/** Saves rows as a .csv file. Adds a byte-order mark so Excel reads accents correctly. */
export function downloadCSV<R>(filename: string, rows: R[], columns: Parameters<typeof toCSV<R>>[1]) {
  const blob = new Blob(["\ufeff" + toCSV(rows, columns)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename.endsWith(".csv") ? filename : `${filename}.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
