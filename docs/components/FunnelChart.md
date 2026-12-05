# FunnelChart

Stages in order, with how many made it through each and the share kept from the stage before.

**Use it for:** Sign-up to paid, checkout steps, run stages. Stages must be in order and each a subset of the one before.

**Use something else:** Use a BarChart when the stages aren't a sequence.

## Example

```tsx
import { FunnelChart } from "@psbailey/tidewater";

export function FunnelChartExample() {
  return (
    <FunnelChart title="Trial to paid, last 30 days" stages={[
      { label: "Signed up", value: 4820 },
      { label: "Connected a source", value: 2910 },
      { label: "First run", value: 2240 },
      { label: "Invited a teammate", value: 860 },
      { label: "Paid", value: 412 },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `stages` (required) | `{ label: string; value: number; }[]` | – | { label, value }[], first stage first. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats the counts. |
| `title` | `string` | `Funnel` | Heading text. |

## Keyboard and accessibility

- Numbers and percentages are real text next to each bar, not only bar widths.
