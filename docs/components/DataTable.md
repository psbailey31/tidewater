# DataTable

Table with sortable columns, row selection, pagination, hidden columns, compact density, loading and empty states. Also: multi-column sort, resizable and reorderable columns, groups with subtotals, a bulk-action bar and virtual rows (see the Table pages).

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
| `bulkActions` | `ReactNode \| ((ctx: BulkContext<R>) => ReactNode)` | – | Shown above the table while rows are selected. Give nodes, or a function that receives the selected rows and a clear() function. |
| `cards` | `boolean` | – | Below 640px, shows each row as a card with labelled fields. |
| `columnOrder` | `string[]` | – | Column keys in display order. Pass with onColumnOrderChange to control it. Keys you leave out go last. |
| `columnWidths` | `Record<string, number>` | – | Column widths in pixels by column key. Pass with onColumnWidthsChange to control them, or save them in a view. |
| `defaultColumnOrder` | `string[]` | – |  |
| `defaultSort` | `SortState` | `null` | Sort when the table first shows: { key, dir }. |
| `defaultSorts` | `SortKey[]` | – | Sort list applied when the table first shows. |
| `density` | `"comfortable" \| "compact"` | `comfortable` | compact tightens row padding. |
| `empty` | `ReactNode` | – | Shown instead of rows when there are none. |
| `expandable` | `((r: R) => ReactNode)` | – | Detail shown under a row when its chevron is opened. |
| `groupBy` | `((r: R) => string)` | – | Groups rows that return the same text, in the order each group first appears. Each group gets a header row you can collapse. |
| `groupLabel` | `((key: string, rows: R[]) => ReactNode)` | – | Text for a group's header row. Receives the key and all rows in the group. Default: the key and a count. |
| `groupsStartClosed` | `boolean` | – | Start with every group collapsed. |
| `height` | `number` | `420` | Height of the scrolling area when `virtual`, in pixels. Default 420. |
| `hiddenColumns` | `string[]` | – | Column keys to hide. Pair with <ColumnToggle> to let people choose. |
| `loading` | `boolean` | – | Shows skeleton rows. |
| `manualSort` | `boolean` | – | Rows are already sorted by your server; the table only reports clicks. |
| `minColumnWidth` | `number` | `64` | Narrowest a column can be made, in pixels. Default 64. |
| `multiSort` | `boolean` | – | Lets people hold Shift and click more headers to sort by several columns. Each sorted header shows its position. |
| `onColumnOrderChange` | `((order: string[]) => void)` | – |  |
| `onColumnWidthsChange` | `((widths: Record<string, number>) => void)` | – |  |
| `onPageChange` | `((page: number) => void)` | – |  |
| `onRowClick` | `((r: R) => void)` | – |  |
| `onSelectChange` | `((ids: string[]) => void)` | – | Called with the selected row keys. |
| `onSortChange` | `((sort: SortState) => void)` | – | Called with { key, dir } or null when a header is clicked. |
| `onSortsChange` | `((sorts: SortKey[]) => void)` | – |  |
| `page` | `number` | – | Current page, starting at 1. Pass with onPageChange to control it; otherwise the table keeps its own. |
| `pageSize` | `number` | – | Rows per page. Adds pagination under the table. Leave out to show every row. |
| `reorderable` | `boolean` | – | Adds a grip to each header. Drag it to move the column, or focus it and press the left and right arrow keys. |
| `resizable` | `boolean` | – | Adds a drag handle to each header's right edge. Arrow keys resize it when focused. Double-click restores the original width. |
| `rowHeight` | `number` | `40` | Row height when `virtual`, in pixels. Default 40. |
| `selectable` | `boolean` | – | Adds a checkbox column. |
| `selected` | `string[]` | – | Id of the selected entry. |
| `showTotals` | `boolean` | – | Adds a totals row under the table, using each column's `total`. |
| `sort` | `SortState` | – | Controlled sort. Pair with onSortChange. |
| `sorts` | `SortKey[]` | – | Current sort as a list, first entry first. Pass with onSortsChange to control it. Takes the place of `sort`. |
| `stickyFirst` | `boolean` | – | Keeps the first column in view while the table scrolls sideways. |
| `virtual` | `boolean` | – | Draws only the rows in view, so thousands of rows stay fast. Rows share one height; long text is cut off with an ellipsis. Ignores pageSize and expandable. |

## TableHeader props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` | – | Accessible name. |
| `align` | `"left" \| "right"` | – | Which edge the panel lines up with. |
| `children` | `ReactNode` | – | Extra controls placed after the label, such as a resize handle. |
| `dir` | `"desc" \| "asc" \| null` | – | Current sort direction, or null. |
| `onSort` | `((e: MouseEvent<HTMLButtonElement, MouseEvent>) => void)` | – | Called when the header is pressed. |
| `priority` | `number` | – | Position in a multi-column sort (1, 2, 3…). Shown as a small number next to the arrow. |
| `sortable` | `boolean` | – | Shows the sort control. |
| `thProps` | `(ThHTMLAttributes<HTMLTableCellElement> & { [data: `data-${string}`]: string; })` | – | Extra attributes for the <th>. |

## Keyboard and accessibility

- Sortable headers are buttons with aria-sort. A click cycles: first direction, the other direction, unsorted.
- Select-all covers the visible page and shows an indeterminate state when some rows are picked.
