# ColumnToggle

A Columns button that lists every column with a checkbox.

## Example

```tsx
import { useState } from "react";
import { ColumnToggle } from "@psbailey/tidewater";

type Run = { id: string; flow: string; owner: string; items: number; status: "done" | "failed" | "running" | "queued" };
const FLOWS = ["Invoice reconciliation", "Expense sync", "Payroll export", "Vendor renewals", "Contract intake"];
const OWNERS = ["Dana Kim", "Priya Shah", "Tomás Rivera"];
const STATES: Run["status"][] = ["done", "done", "done", "failed", "running", "queued"];
const RUNS: Run[] = Array.from({ length: 2000 }, (_, i) => ({
  id: `R-${9000 - i}`, flow: FLOWS[i % 5], owner: OWNERS[i % 3], items: (i * 37) % 400, status: STATES[i % 6],
}));

export function ColumnToggleExample() {
  const [hidden, setHidden] = useState<string[]>([]);
  const cols = [{ key: "id", header: "Run" }, { key: "owner", header: "Owner" }, { key: "items", header: "Items" }];
  return <span className="row"><ColumnToggle columns={cols} hidden={hidden} onChange={setHidden} locked={["id"]} /><span className="tw-sub">Hidden: {hidden.join(", ") || "none"}</span></span>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` (required) | `{ key: string; header: string; }[]` | – | Column definitions: { key, header, render }. |
| `hidden` (required) | `string[]` | – | Keys of hidden columns. Pass the same array to DataTable's hiddenColumns. |
| `onChange` (required) | `(hidden: string[]) => void` | – | Called with the new value. |
| `locked` | `string[]` | `[]` | Keys that cannot be hidden. |
