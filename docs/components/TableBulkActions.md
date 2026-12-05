# TableBulkActions

A bar above the table with actions for the selected rows, and a link to select every row, not only the page.

**Use it for:** Delete, export, assign. Pass bulkActions as nodes, or as a function that receives { ids, rows, clear }. The bar shows only while rows are selected.

## Example

```tsx
import { useState } from "react";
import { Button, DataTable, Icon, StatusChip } from "@psbailey/tidewater";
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

export function TableBulkActionsExample() {
  const [rows, setRows] = useState(ORDERS);
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable columns={ORDER_COLUMNS} rows={rows} rowKey={(r) => r.id} pageSize={5} selectable selected={selected} onSelectChange={setSelected}
      bulkActions={({ ids, clear }) => (
        <>
          <Button size="sm" icon={<Icon name="download" />} onClick={() => clear()}>Export</Button>
          <Button size="sm" variant="danger" icon={<Icon name="trash" />} onClick={() => { setRows((rs) => rs.filter((r) => !ids.includes(r.id))); clear(); }}>Delete</Button>
        </>
      )} />
  );
}
```

## Keyboard and accessibility

- The bar is a labelled region and the count is a live status, so the change is announced when the first row is ticked.
- Select-all on the header covers the current page. “Select all N rows” in the bar covers every row.
