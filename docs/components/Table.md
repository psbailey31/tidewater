# Table

A simple read-only table.

## Example

```tsx
import { Badge, Table } from "@psbailey/tidewater";
import type { Column } from "@psbailey/tidewater";

type Run = { id: string; flow: string; items: number; started: Date; status: "done" | "failed" | "running" };
const RUNS: Run[] = [
  { id: "R-8841", flow: "Invoice reconciliation", items: 214, started: new Date(2026, 11, 4, 9, 40), status: "failed" },
  { id: "R-8839", flow: "Expense sync", items: 212, started: new Date(2026, 11, 4, 11, 0), status: "done" },
  { id: "R-8846", flow: "Payroll export", items: 48, started: new Date(2026, 11, 4, 10, 47), status: "running" },
];
const STATUS_ORDER = { failed: 0, running: 1, done: 2 };

export function TableExample() {
  const columns: Column<Run>[] = [
    { key: "flow", header: "Workflow", render: (r) => r.flow },
    { key: "status", header: "Status", render: (r) => <Badge tone={r.status === "failed" ? "bad" : "ok"}>{r.status}</Badge> },
  ];
  return <Table columns={columns} rows={RUNS} rowKey={(r) => r.id} onRowClick={(r) => alert(r.id)} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `Column<R>[]` | – | Column definitions: { key, header, render }. |
| `rowKey` (required) | `(r: R) => string` | – | Returns a stable unique key for a row. |
| `rows` (required) | `R[]` | – | The data, one object per row. |
| `empty` | `ReactNode` | – | Shown instead of rows when there are none. |
| `onRowClick` | `((r: R) => void)` | – | Makes rows clickable. |
