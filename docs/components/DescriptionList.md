# DescriptionList

Label and value pairs for detail panels.

## Example

```tsx
import { DescriptionList, StatusChip } from "@psbailey/tidewater";

type Run = { id: string; flow: string; owner: string; items: number; status: "done" | "failed" | "running" | "queued" };
const FLOWS = ["Invoice reconciliation", "Expense sync", "Payroll export", "Vendor renewals", "Contract intake"];
const OWNERS = ["Dana Kim", "Priya Shah", "Tomás Rivera"];
const STATES: Run["status"][] = ["done", "done", "done", "failed", "running", "queued"];
const RUNS: Run[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `R-${9000 - i}`, flow: FLOWS[i % 5], owner: OWNERS[i % 3], items: (i * 37) % 400, status: STATES[i % 6],
}));

export function DescriptionListExample() {
  return (
    <DescriptionList columns={2} items={[
      { label: "Trigger", value: "Weekdays at 09:40" }, { label: "Time zone", value: "Europe/Dublin" },
      { label: "Owner", value: "Dana Kim" }, { label: "Retries", value: "3, five minutes apart" },
      { label: "Status", value: <StatusChip status="running" /> }, { label: "Run ID", value: <span className="tw-mono">R-8846</span> },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ label: string; value: ReactNode; }[]` | – | { label, value }[] |
| `columns` | `2 \| 1 \| 3` | `1` | 1, 2 or 3 pairs per row. |
