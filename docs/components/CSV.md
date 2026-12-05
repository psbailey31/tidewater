# CSV

Turn rows into CSV text or a downloaded file, using the same column definitions as DataTable.

**Use it for:** Export buttons. Each column uses exportValue, then sort, then render() if it returns plain text, so formatted cells export as raw values.

## Example

```tsx
import { toCSV } from "@psbailey/tidewater";

export function CSVExample() {
  const rows = [
    { id: "R-8841", flow: "Invoice reconciliation", items: 1204, note: 'Stripe said "502"' },
    { id: "R-8842", flow: "Payroll, monthly", items: 88, note: "" },
  ];
  const csv = toCSV(rows, [
    { key: "id", header: "Run", render: (r) => r.id },
    { key: "flow", header: "Workflow", render: (r) => r.flow },
    { key: "items", header: "Items", render: (r) => r.items },
    { key: "note", header: "Note", render: (r) => r.note },
  ]);
  return <pre className="tw-mono" style={{ margin: 0, whiteSpace: "pre-wrap" }}>{csv}</pre>;
}
```

## Hook

```ts
toCSV(rows, columns) → string
downloadCSV("runs.csv", rows, columns)

Values with commas, quotes or line breaks are quoted. The file starts with a byte-order mark so Excel reads accents.
```
