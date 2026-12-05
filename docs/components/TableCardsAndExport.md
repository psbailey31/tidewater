# TableCardsAndExport

Three DataTable options: a sticky first column, rows as cards on phones, and CSV export.

**Use it for:** stickyFirst for wide tables that scroll sideways. cards for tables people use on phones: below 640px each row becomes a card with its column names. downloadCSV(name, rows, columns) saves what the table shows.

## Example

```tsx
import { Button, DataTable, Icon, StatusChip, downloadCSV } from "@psbailey/tidewater";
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

export function TableCardsAndExportExample() {
  const columns: DataColumn<Account>[] = [
    { key: "name", header: "Account", render: (r) => <strong>{r.name}</strong>, sort: (r) => r.name },
    { key: "owner", header: "Owner", render: (r) => r.owner },
    { key: "country", header: "Country", render: (r) => r.country },
    { key: "seats", header: "Seats", align: "right", render: (r) => r.seats, sort: (r) => r.seats },
    // exportValue: what goes in the CSV, here the plain number instead of "€2,400".
    { key: "mrr", header: "MRR", align: "right", render: (r) => eur(r.mrr), sort: (r) => r.mrr, exportValue: (r) => r.mrr },
    { key: "status", header: "Status", render: (r) => <StatusChip status={r.status} />, exportValue: (r) => r.status },
  ];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <Button size="sm" icon={<Icon name="download" />} onClick={() => downloadCSV("accounts.csv", ACCOUNTS, columns)}>Export CSV</Button>
      </div>
      {/* stickyFirst keeps Account in view while scrolling sideways; cards turns rows into cards below 640px. */}
      <div style={{ maxWidth: 560 }}>
        <DataTable columns={columns} rows={ACCOUNTS} rowKey={(r) => r.id} stickyFirst cards />
      </div>
    </div>
  );
}
```

## Keyboard and accessibility

- In card mode the header row stays in the markup for screen readers, and each value is labelled by its column.
