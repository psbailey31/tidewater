# Feed

An activity list: what happened, details and when.

## Example

```tsx
import { Feed } from "@psbailey/tidewater";

export function FeedExample() {
  return (
    <Feed items={[
      { title: "Expense sync finished", sub: "R-8839 · 212 receipts", when: "11:00", tone: "ok" },
      { title: "Invoice reconciliation failed", sub: "R-8841 · Stripe 502", when: "09:40", tone: "bad" },
      { title: "Priya Shah edited Payroll export", sub: "Changed the export folder", when: "Yesterday" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ title: string; sub: string; when: string; tone?: "ok" \| "bad" \| undefined; }[]` | – | The entries to show. |
