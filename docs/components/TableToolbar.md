# TableToolbar

The bar above a table: search, filters and actions.

**Use it for:** This example also shows DataTable's pageSize and hiddenColumns with ColumnToggle.

## Example

```tsx
import { useState, useMemo } from "react";
import { Button, ColumnToggle, DataTable, Filter, Icon, StatusChip, TableToolbar } from "@psbailey/tidewater";
import type { DataColumn } from "@psbailey/tidewater";

type Run = { id: string; flow: string; owner: string; items: number; status: "done" | "failed" | "running" | "queued" };
const FLOWS = ["Invoice reconciliation", "Expense sync", "Payroll export", "Vendor renewals", "Contract intake"];
const OWNERS = ["Dana Kim", "Priya Shah", "Tomás Rivera"];
const STATES: Run["status"][] = ["done", "done", "done", "failed", "running", "queued"];
const RUNS: Run[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `R-${9000 - i}`, flow: FLOWS[i % 5], owner: OWNERS[i % 3], items: (i * 37) % 400, status: STATES[i % 6],
}));

export function TableToolbarExample() {
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState("Any owner");
  const [hidden, setHidden] = useState<string[]>(["items"]);
  const columns: DataColumn<Run>[] = [
    { key: "id", header: "Run", render: (r) => <span className="tw-mono">{r.id}</span>, sort: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow, sort: (r) => r.flow },
    { key: "owner", header: "Owner", render: (r) => r.owner, sort: (r) => r.owner },
    { key: "items", header: "Items", render: (r) => r.items, sort: (r) => r.items, align: "right" },
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];
  const rows = useMemo(() => RUNS.slice(0, 60).filter((r) =>
    (owner === "Any owner" || r.owner === owner) && `${r.id} ${r.flow}`.toLowerCase().includes(q.toLowerCase())), [q, owner]);
  return (
    <>
      <TableToolbar
        search={{ value: q, onChange: setQ, placeholder: "Search runs" }}
        filters={<Filter label="Owner" value={owner} onChange={setOwner} options={["Any owner", ...OWNERS]} />}
        actions={<>
          <ColumnToggle columns={columns} hidden={hidden} onChange={setHidden} locked={["id"]} />
          <Button size="sm" icon={<Icon name="download" />}>Export</Button>
        </>} />
      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} hiddenColumns={hidden} pageSize={8} density="compact" />
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `ReactNode` | – | Buttons, aligned right. |
| `filters` | `ReactNode` | – | Filter selects or ToggleGroups. |
| `search` | `{ value: string; onChange: (v: string) => void; placeholder?: string; }` | – | { value, onChange, placeholder? } adds a search field. |
