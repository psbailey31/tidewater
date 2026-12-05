# TableMultiSort

Sort by several columns. Shift+click adds a column, and each sorted header shows its place.

**Use it for:** Lists where one column has many ties, such as region then total. Add multiSort, and read or control the list with sorts, defaultSorts and onSortsChange. onSortChange still reports the first column.

**Use something else:** A single column sort needs no extra props: defaultSort and sort work as before.

## Example

```tsx
import { useState } from "react";
import { DataTable, StatusChip } from "@psbailey/tidewater";
import type { DataColumn, Status, SortKey } from "@psbailey/tidewater";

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

export function TableMultiSortExample() {
  const [sorts, setSorts] = useState<SortKey[]>([{ key: "region", dir: "asc" }, { key: "total", dir: "desc" }]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p className="tw-sub">Click a header to sort by it alone. Hold Shift and click to add another column. Each header shows its place in the order.</p>
      <DataTable columns={ORDER_COLUMNS} rows={ORDERS} rowKey={(r) => r.id} multiSort sorts={sorts} onSortsChange={setSorts} />
    </div>
  );
}
```

## Keyboard and accessibility

- Shift+Enter on a header button adds it to the sort, the same as Shift+click. Each sorted header keeps aria-sort and shows its number.
- Without Shift, a click sorts by that column alone.
