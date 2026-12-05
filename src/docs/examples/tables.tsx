import { useMemo, useState } from "react";
import { Button, ColumnToggle, DataTable, Icon, SavedViews, StatusChip, TableToolbar, useSavedViews } from "../../lib";
import type { DataColumn, SortKey, Status } from "../../lib";

// #region setup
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
// #endregion

// #region TableMultiSort
export function TableMultiSortExample() {
  const [sorts, setSorts] = useState<SortKey[]>([{ key: "region", dir: "asc" }, { key: "total", dir: "desc" }]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p className="tw-sub">Click a header to sort by it alone. Hold Shift and click to add another column. Each header shows its place in the order.</p>
      <DataTable columns={ORDER_COLUMNS} rows={ORDERS} rowKey={(r) => r.id} multiSort sorts={sorts} onSortsChange={setSorts} />
    </div>
  );
}
// #endregion

// #region TableColumns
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
// #endregion

// #region TableGroups
export function TableGroupsExample() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable columns={ORDER_COLUMNS} rows={ORDERS} rowKey={(r) => r.id} selectable selected={selected} onSelectChange={setSelected}
      groupBy={(r) => r.region} showTotals defaultSorts={[{ key: "total", dir: "desc" }]} />
  );
}
// #endregion

// #region TableBulkActions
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
// #endregion

// #region TableViews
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
// #endregion

// #region TableVirtual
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
// #endregion
