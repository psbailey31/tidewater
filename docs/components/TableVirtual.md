# TableVirtual

Thousands of rows without slowdown: only the rows in view are drawn.

**Use it for:** Add virtual to DataTable, with a height and a rowHeight. Sorting, selection, multi-sort, grouping, totals and column changes still work. Rows share one height, so long text is cut off with an ellipsis. pageSize and expandable are ignored in this mode.

**Use something else:** pageSize for most tables. VirtualTable is the lighter component when you need no sorting or selection.

## Example

```tsx
import { useMemo } from "react";
import { DataTable, StatusChip } from "@psbailey/tidewater";
import type { DataColumn, Status } from "@psbailey/tidewater";

type Order = { id: string; customer: string; region: string; status: Status; items: number; total: number; placed: Date };
const PROVINCES = ["Leinster", "Munster", "Connacht", "Ulster"];
const CUSTOMERS = ["Harbour Logistics", "Northwind Foods", "Bluefin Analytics", "Copperleaf Studio", "Tern Energy", "Glenmore Dairy", "Slate & Sons", "Kestrel Print"];
const STATUSES: Status[] = ["done", "running", "paused", "failed"];
const ORDERS: Order[] = Array.from({ length: 14 }, (_, i) => ({
  id: `O-${2001 + i}`, customer: CUSTOMERS[i % CUSTOMERS.length], region: PROVINCES[(i * 3) % PROVINCES.length], status: STATUSES[(i * 5) % STATUSES.length],
  items: 2 + ((i * 7) % 19), total: 180 + ((i * 937) % 4200), placed: new Date(2026, 10, 1 + i),
}));
const eur = (n: number) => n.toLocaleString("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const sum = (rows: Order[], f: (o: Order) => number) => rows.reduce((s, r) => s + f(r), 0);
const ORDER_COLUMNS: DataColumn<Order>[] = [
  { key: "id", header: "Order", render: (r) => r.id, sort: (r) => r.id },
  { key: "customer", header: "Customer", render: (r) => r.customer, sort: (r) => r.customer },
  { key: "region", header: "Region", render: (r) => r.region, sort: (r) => r.region },
  { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} />, sort: (r) => r.status },
  { key: "items", header: "Items", align: "right", render: (r) => r.items, sort: (r) => r.items, total: (rows) => sum(rows, (o) => o.items) },
  { key: "total", header: "Total", align: "right", render: (r) => eur(r.total), sort: (r) => r.total, firstDir: "desc", total: (rows) => eur(sum(rows, (o) => o.total)) },
];

export function TableVirtualExample() {
  const rows = useMemo<Order[]>(() => Array.from({ length: 20000 }, (_, i) => ({
    id: `O-${10000 + i}`, customer: CUSTOMERS[i % CUSTOMERS.length], region: PROVINCES[(i * 3) % PROVINCES.length], status: STATUSES[(i * 5) % STATUSES.length],
    items: 1 + (i % 23), total: 90 + ((i * 7919) % 9000), placed: new Date(2026, 0, 1 + (i % 330)),
  })), []);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <p className="tw-sub">{rows.length.toLocaleString("en-IE")} rows. Only the ones in view are in the page.</p>
      <DataTable columns={ORDER_COLUMNS} rows={rows} rowKey={(r) => r.id} virtual height={320} rowHeight={40} multiSort />
    </div>
  );
}
```

## Keyboard and accessibility

- The scrolling area is a focusable region named “Table, N rows”. Rows carry aria-rowindex, so screen readers announce their real position.
