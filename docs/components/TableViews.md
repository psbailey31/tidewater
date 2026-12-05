# TableViews

Save the current filters, sort, columns, order and widths under a name, and bring them back later.

**Use it for:** Tables people set up the same way each time. SavedViews shows the list and the save form; useSavedViews keeps them in localStorage. The state you save is whatever object you pass as current, so include search and filters as well as the table settings. The button says “changed” when the table no longer matches the active view.

## Example

```tsx
import { useState, useMemo } from "react";
import { ColumnToggle, DataTable, SavedViews, StatusChip, TableToolbar, useSavedViews } from "@psbailey/tidewater";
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

type OrderView = { sorts: SortKey[]; hidden: string[]; order: string[]; widths: Record<string, number>; search: string };
const DEFAULT_VIEW: OrderView = { sorts: [], hidden: [], order: [], widths: {}, search: "" };

export function TableViewsExample() {
  const [view, setView] = useState<OrderView>(DEFAULT_VIEW);
  const saved = useSavedViews<OrderView>("orders-example", [
    { id: "big", name: "Biggest orders", state: { ...DEFAULT_VIEW, sorts: [{ key: "total", dir: "desc" }], hidden: ["items"] } },
  ]);
  const patch = (p: Partial<OrderView>) => setView((v) => ({ ...v, ...p }));
  const rows = useMemo(() => ORDERS.filter((r) => `${r.customer} ${r.region}`.toLowerCase().includes(view.search.toLowerCase())), [view.search]);
  return (
    <div>
      <TableToolbar search={{ value: view.search, onChange: (search) => patch({ search }), placeholder: "Search customer or region" }}
        actions={(
          <>
            <ColumnToggle columns={ORDER_COLUMNS} hidden={view.hidden} onChange={(hidden) => patch({ hidden })} locked={["id"]} />
            <SavedViews {...saved} current={view} defaultState={DEFAULT_VIEW} onApply={(state) => setView(state)} />
          </>
        )} />
      <DataTable columns={ORDER_COLUMNS} rows={rows} rowKey={(r) => r.id} multiSort resizable reorderable
        sorts={view.sorts} onSortsChange={(sorts) => patch({ sorts })} hiddenColumns={view.hidden}
        columnOrder={view.order} onColumnOrderChange={(order) => patch({ order })}
        columnWidths={view.widths} onColumnWidthsChange={(widths) => patch({ widths })} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `current` (required) | `V` | – | The table setup now. A plain object; key order does not matter when comparing. |
| `onApply` (required) | `(state: V, view: SavedView<V> \| null) => void` | – | Called with the saved state. Put it back into your table props. |
| `onSave` (required) | `(name: string, state: V) => string \| void` | – | Called with a name and the current state. Return the new id to make that view active. |
| `views` (required) | `SavedView<V>[]` | – |  |
| `defaultState` | `V` | – | Adds a Default view entry that applies this state. |
| `onDelete` | `((id: string) => void)` | – |  |
| `onUpdate` | `((id: string, state: V) => void)` | – |  |

## Hook

```ts
useSavedViews<V>(storageKey, initial?) → { views, onSave, onUpdate, onDelete }

Spread the result into <SavedViews>. To store views on a server instead, skip the hook and pass your own views and callbacks.
```
