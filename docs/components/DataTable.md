# DataTable

Table with sortable columns, row selection, compact density, loading and empty states.

**Use something else:** Table for simple read-only lists.

## Example

```tsx
import { useState } from "react";
import { DataTable, StatusChip } from "tidewater";
import type { DataColumn } from "tidewater";

type Run = { id: string; flow: string; items: number; status: "done" | "failed" | "running" };
const RUNS: Run[] = [
  { id: "R-8841", flow: "Invoice reconciliation", items: 214, status: "failed" },
  { id: "R-8839", flow: "Expense sync", items: 212, status: "done" },
  { id: "R-8846", flow: "Payroll export", items: 48, status: "running" },
];

export function DataTableExample() {
  const [selected, setSelected] = useState<string[]>([]);
  const columns: DataColumn<Run>[] = [
    { key: "id", header: "Run", render: (r) => <span className="tw-mono">{r.id}</span>, sort: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow, sort: (r) => r.flow },
    { key: "items", header: "Items", render: (r) => r.items, sort: (r) => r.items, align: "right" },
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];
  return <DataTable columns={columns} rows={RUNS} rowKey={(r) => r.id} selectable selected={selected} onSelectChange={setSelected} />;
}
```

## DataTable props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `DataColumn<R>[]` | – | { key, header, render, sort?, align?, width? }[]. Give sort a function to make the column sortable. |
| `rowKey` (required) | `(r: R) => string` | – | Returns a stable unique key for a row. |
| `rows` (required) | `R[]` | – | The data, one object per row. |
| `density` | `"comfortable" \| "compact"` | `comfortable` | compact tightens row padding. |
| `empty` | `ReactNode` | – | Shown instead of rows when there are none. |
| `loading` | `boolean` | – | Shows skeleton rows. |
| `onSelectChange` | `((ids: string[]) => void)` | – | Called with the selected row keys. |
| `selectable` | `boolean` | – | Adds a checkbox column. |
| `selected` | `string[]` | – | Id of the selected entry. |

## TableHeader props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `align` | `"left" \| "right"` | – | Which edge the panel lines up with. |
| `dir` | `"asc" \| "desc" \| null` | – | Current sort direction, or null. |
| `onSort` | `(() => void)` | – | Called when the header is pressed. |
| `sortable` | `boolean` | – | Shows the sort control. |

## Keyboard and accessibility

- Sortable headers are buttons with aria-sort. Select-all shows an indeterminate state.
