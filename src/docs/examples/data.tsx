import { useState } from "react";
import { Badge, DataTable, Feed, StatusChip, Table } from "../../lib";
import type { Column, DataColumn } from "../../lib";

// #region setup
type Run = { id: string; flow: string; items: number; started: Date; status: "done" | "failed" | "running" };
const RUNS: Run[] = [
  { id: "R-8841", flow: "Invoice reconciliation", items: 214, started: new Date(2026, 11, 4, 9, 40), status: "failed" },
  { id: "R-8839", flow: "Expense sync", items: 212, started: new Date(2026, 11, 4, 11, 0), status: "done" },
  { id: "R-8846", flow: "Payroll export", items: 48, started: new Date(2026, 11, 4, 10, 47), status: "running" },
];
const STATUS_ORDER = { failed: 0, running: 1, done: 2 };
// #endregion

// #region DataTable
export function DataTableExample() {
  const [selected, setSelected] = useState<string[]>([]);
  const columns: DataColumn<Run>[] = [
    // sort: (row) => value makes a column sortable by that value.
    { key: "id", header: "Run", render: (r) => <span className="tw-mono">{r.id}</span>, sort: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow }, // no sort: this header is not clickable
    { key: "started", header: "Started", render: (r) => r.started.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      sort: (r) => r.started, firstDir: "desc" }, // newest first on the first click
    { key: "items", header: "Items", render: (r) => r.items, sort: (r) => r.items, align: "right" },
    // compare: a custom order instead of a value.
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} />, compare: (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] },
  ];
  return (
    <DataTable columns={columns} rows={RUNS} rowKey={(r) => r.id} defaultSort={{ key: "started", dir: "desc" }}
      selectable selected={selected} onSelectChange={setSelected} />
  );
}
// #endregion

// #region Table
export function TableExample() {
  const columns: Column<Run>[] = [
    { key: "flow", header: "Workflow", render: (r) => r.flow },
    { key: "status", header: "Status", render: (r) => <Badge tone={r.status === "failed" ? "bad" : "ok"}>{r.status}</Badge> },
  ];
  return <Table columns={columns} rows={RUNS} rowKey={(r) => r.id} onRowClick={(r) => alert(r.id)} />;
}
// #endregion

// #region Feed
export function FeedExample() {
  return (
    <Feed items={[
      { title: "Expense sync finished", sub: "R-8839 · 212 receipts", when: "11:00", tone: "ok" },
      { title: "Invoice reconciliation failed", sub: "R-8841 · Stripe 502", when: "09:40", tone: "bad" },
      { title: "Priya Shah edited Payroll export", sub: "Changed the export folder", when: "Yesterday" },
    ]} />
  );
}
// #endregion
