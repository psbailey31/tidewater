# TableColumns

Resize columns by dragging a header edge, and reorder them by dragging a grip. Both work from the keyboard.

**Use it for:** Wide tables where people want to see their own columns. Add resizable and reorderable. Keep the layout in your own state with columnWidths and columnOrder, so it can go into a saved view. Set resizable: false or movable: false on a column to lock it.

## Example

```tsx
import { useState } from "react";
import { Button, DataTable, StatusChip } from "@psbailey/tidewater";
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

export function TableColumnsExample() {
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [order, setOrder] = useState<string[]>([]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p className="tw-sub">Drag the edge of a header to resize it, or focus the edge and use the arrow keys. Drag the dots on a header to move it, or focus them and use the arrow keys.</p>
      <DataTable columns={ORDER_COLUMNS} rows={ORDERS.slice(0, 6)} rowKey={(r) => r.id} resizable reorderable
        columnWidths={widths} onColumnWidthsChange={setWidths} columnOrder={order} onColumnOrderChange={setOrder} />
      <div className="row">
        <Button size="sm" onClick={() => { setWidths({}); setOrder([]); }}>Reset layout</Button>
      </div>
    </div>
  );
}
```

## Keyboard and accessibility

- The resize edge is a focusable separator. Left and right arrows change the width by 16px, or 64px with Shift. Double-click restores the original width.
- The grip is a button: focus it and press the left or right arrow to move the column. The move is announced, for example “Region moved to position 2 of 6”.
- Dragging with a pointer is an extra, not the only way.
