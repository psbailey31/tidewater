# TableInlineEdit

Edit a DataTable cell in place: text, number or a select, with validation and async saving.

**Use it for:** Quick fixes to a few fields, such as names, owners and limits. Add edit: { value, onCommit, type?, options?, validate? } to a column.

**Use something else:** Use a form in a Drawer when changes depend on each other or need review before saving.

## Example

```tsx
import { useState } from "react";
import { DataTable } from "@psbailey/tidewater";
import type { DataColumn, Status } from "@psbailey/tidewater";

type Account = { id: string; name: string; owner: string; plan: string; seats: number; mrr: number; status: Status; country: string };
const ACCOUNTS: Account[] = [
  { id: "A-1042", name: "Harbour Logistics", owner: "Aoife Byrne", plan: "Scale", seats: 48, mrr: 2400, status: "running", country: "Ireland" },
  { id: "A-1043", name: "Northwind Foods", owner: "Cian Walsh", plan: "Team", seats: 12, mrr: 480, status: "paused", country: "United Kingdom" },
  { id: "A-1051", name: "Bluefin Analytics", owner: "Niamh Kelly", plan: "Scale", seats: 31, mrr: 1550, status: "running", country: "Germany" },
  { id: "A-1060", name: "Copperleaf Studio", owner: "Oisín Ryan", plan: "Starter", seats: 4, mrr: 96, status: "failed", country: "Netherlands" },
  { id: "A-1066", name: "Tern Energy", owner: "Saoirse Doyle", plan: "Team", seats: 19, mrr: 760, status: "done", country: "France" },
];
const PLANS = ["Starter", "Team", "Scale"].map((p) => ({ value: p, label: p }));
const eur = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function TableInlineEditExample() {
  const [rows, setRows] = useState(ACCOUNTS);
  const update = (id: string, patch: Partial<Account>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const columns: DataColumn<Account>[] = [
    { key: "name", header: "Account", render: (r) => r.name,
      edit: { value: (r) => r.name, onCommit: (r, v) => update(r.id, { name: v.trim() }), validate: (v) => (v.trim() ? null : "Name can't be empty") } },
    { key: "plan", header: "Plan", render: (r) => r.plan,
      edit: { type: "select", options: PLANS, value: (r) => r.plan, onCommit: (r, v) => update(r.id, { plan: v }) } },
    { key: "seats", header: "Seats", align: "right", render: (r) => r.seats,
      edit: { type: "number", value: (r) => r.seats, onCommit: (r, v) => update(r.id, { seats: Number(v) }),
        validate: (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? null : "Whole number above 0") } },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />;
}
```

## Keyboard and accessibility

- Each editable cell is a button: Enter, F2 or double-click opens the editor. Enter saves, Esc cancels, leaving the field saves.
- Validation errors are announced and keep the editor open. If onCommit throws, its message is shown.
