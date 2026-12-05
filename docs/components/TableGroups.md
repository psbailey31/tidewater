# TableGroups

Group rows under collapsible headers with a subtotal per column, and a totals row at the bottom.

**Use it for:** Rows with a natural category, such as region or owner. groupBy returns the group name. Give a column total: (rows) => value to fill its subtotal and the totals row. Groups appear in the order their first row appears in the sorted rows. Subtotals cover the whole group, including rows on other pages.

**Use something else:** Filter tabs or a Select when people only ever look at one group at a time.

## Example

```tsx
import { useState } from "react";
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

export function TableGroupsExample() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable columns={ORDER_COLUMNS} rows={ORDERS} rowKey={(r) => r.id} selectable selected={selected} onSelectChange={setSelected}
      groupBy={(r) => r.region} showTotals defaultSorts={[{ key: "total", dir: "desc" }]} />
  );
}
```

## Keyboard and accessibility

- Each group header has a button with aria-expanded, and a checkbox that selects the whole group (indeterminate when some are picked).
