# TableExpandable

DataTable rows that open to show more detail underneath.

**Use it for:** Detail that is useful in passing but would crowd the row: owner, notes, a small chart. Pass expandable={(row) => node}.

**Use something else:** If people need the detail to decide, give it a column. If it's a whole page, use onRowClick to open a Drawer.

## Example

```tsx
import { DataTable, DescriptionList, StatusChip } from "@psbailey/tidewater";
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

export function TableExpandableExample() {
  const columns: DataColumn<Account>[] = [
    { key: "name", header: "Account", render: (r) => r.name, sort: (r) => r.name },
    { key: "plan", header: "Plan", render: (r) => r.plan },
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} /> },
  ];
  return (
    <DataTable columns={columns} rows={ACCOUNTS} rowKey={(r) => r.id}
      expandable={(r) => (
        <DescriptionList items={[
          { label: "Owner", value: r.owner },
          { label: "Seats", value: r.seats },
          { label: "Monthly revenue", value: eur(r.mrr) },
          { label: "Country", value: r.country },
        ]} />
      )} />
  );
}
```

## Keyboard and accessibility

- Each row has a toggle button with aria-expanded, named after the row.
