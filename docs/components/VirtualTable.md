# VirtualTable

Renders only the rows in view, so thousands of rows stay fast.

**Use something else:** DataTable with pageSize for most lists. VirtualTable when people scroll a long log.

## Example

```tsx
import { StatusChip, VirtualTable } from "@psbailey/tidewater";

type Run = { id: string; flow: string; owner: string; items: number; status: "done" | "failed" | "running" | "queued" };
const FLOWS = ["Invoice reconciliation", "Expense sync", "Payroll export", "Vendor renewals", "Contract intake"];
const OWNERS = ["Dana Kim", "Priya Shah", "Tomás Rivera"];
const STATES: Run["status"][] = ["done", "done", "done", "failed", "running", "queued"];
const RUNS: Run[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `R-${9000 - i}`, flow: FLOWS[i % 5], owner: OWNERS[i % 3], items: (i * 37) % 400, status: STATES[i % 6],
}));

export function VirtualTableExample() {
  return (
    <VirtualTable rows={RUNS} rowKey={(r) => r.id} height={320} columns={[
      { key: "id", header: "Run", width: 100, render: (r) => <span className="tw-mono">{r.id}</span> },
      { key: "flow", header: "Workflow", render: (r) => r.flow },
      { key: "items", header: "Items", align: "right", width: 80, render: (r) => r.items },
      { key: "status", header: "Status", width: 120, render: (r) => <StatusChip status={r.status} /> },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `{ key: string; header: string; render: (r: R) => ReactNode; width?: string \| number \| undefined; align?: "left" \| "right" \| undefined; }[]` | – | Column definitions: { key, header, render }. |
| `rowKey` (required) | `(r: R) => string` | – | Returns a stable unique key for a row. |
| `rows` (required) | `R[]` | – | The data, one object per row. |
| `height` | `number` | `360` | Height of the scroll area. |
| `onRowClick` | `((r: R) => void)` | – |  |
| `overscan` | `number` | `6` | Extra rows rendered above and below the view. |
| `rowHeight` | `number` | `36` | Every row must be this tall, in pixels. |

## Keyboard and accessibility

- The scroll area is focusable, so arrow keys and Page Down scroll it. aria-rowcount gives the full count.
