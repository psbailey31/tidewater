# DataTable

Table with sortable columns, row selection, pagination, hidden columns, compact density, loading and empty states.

**Use it for:** You choose which columns sort and by what. Give a column sort: (row) => value to sort by that value (text sorts naturally, dates by time, empty values last), or compare: (a, b) => number for a custom order such as failed before running before done. Columns with neither are not sortable. firstDir picks the first-click direction.

**Use something else:** Table for simple read-only lists.

## Example

```tsx
import { useState } from "react";
import { DataTable, StatusChip } from "@psbailey/tidewater";
import type { DataColumn } from "@psbailey/tidewater";

type Run = { id: string; flow: string; items: number; started: Date; status: "done" | "failed" | "running" };
const RUNS: Run[] = [
  { id: "R-8841", flow: "Invoice reconciliation", items: 214, started: new Date(2026, 11, 4, 9, 40), status: "failed" },
  { id: "R-8839", flow: "Expense sync", items: 212, started: new Date(2026, 11, 4, 11, 0), status: "done" },
  { id: "R-8846", flow: "Payroll export", items: 48, started: new Date(2026, 11, 4, 10, 47), status: "running" },
];
const STATUS_ORDER = { failed: 0, running: 1, done: 2 };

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
```

## DataTable props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `DataColumn<R>[]` | – | { key, header, render, sort?, compare?, firstDir?, align?, width? }[]. header is the column title. |
| `rowKey` (required) | `(r: R) => string` | – | Returns a stable unique key for a row. |
| `rows` (required) | `R[]` | – | The data, one object per row. |
| `cards` | `boolean` | – | Below 640px, shows each row as a card with labelled fields. |
| `defaultSort` | `SortState` | `null` | Sort when the table first shows: { key, dir }. |
| `density` | `"comfortable" \| "compact"` | `comfortable` | compact tightens row padding. |
| `empty` | `ReactNode` | – | Shown instead of rows when there are none. |
| `expandable` | `((r: R) => ReactNode)` | – | Detail shown under a row when its chevron is opened. |
| `hiddenColumns` | `string[]` | – | Column keys to hide. Pair with <ColumnToggle> to let people choose. |
| `loading` | `boolean` | – | Shows skeleton rows. |
| `manualSort` | `boolean` | – | Rows are already sorted by your server; the table only reports clicks. |
| `onPageChange` | `((page: number) => void)` | – |  |
| `onRowClick` | `((r: R) => void)` | – |  |
| `onSelectChange` | `((ids: string[]) => void)` | – | Called with the selected row keys. |
| `onSortChange` | `((sort: SortState) => void)` | – | Called with { key, dir } or null when a header is clicked. |
| `page` | `number` | – | Current page, starting at 1. Pass with onPageChange to control it; otherwise the table keeps its own. |
| `pageSize` | `number` | – | Rows per page. Adds pagination under the table. Leave out to show every row. |
| `selectable` | `boolean` | – | Adds a checkbox column. |
| `selected` | `string[]` | – | Id of the selected entry. |
| `sort` | `SortState` | – | Controlled sort. Pair with onSortChange. |
| `stickyFirst` | `boolean` | – | Keeps the first column in view while the table scrolls sideways. |

## TableHeader props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `align` | `"left" \| "right"` | – | Which edge the panel lines up with. |
| `dir` | `"desc" \| "asc" \| null` | – | Current sort direction, or null. |
| `onSort` | `(() => void)` | – | Called when the header is pressed. |
| `sortable` | `boolean` | – | Shows the sort control. |

## Keyboard and accessibility

- Sortable headers are buttons with aria-sort. A click cycles: first direction, the other direction, unsorted.
- Select-all covers the visible page and shows an indeterminate state when some rows are picked.
