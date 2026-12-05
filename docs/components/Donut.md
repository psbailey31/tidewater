# Donut

Parts of a whole, with the total in the middle.

**Use something else:** Use BarChart when there are more than about 4 parts.

## Example

```tsx
import { Donut, Legend } from "@psbailey/tidewater";

export function DonutExample() {
  const parts = [
    { label: "Done", value: 310, color: "var(--accent)" },
    { label: "Queued", value: 22, color: "var(--warn)" },
    { label: "Failed", value: 8, color: "var(--bad)" },
  ];
  return <div className="row"><Donut parts={parts} /><Legend items={parts} /></div>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `parts` (required) | `{ label: string; value: number; color: string; }[]` | – | { label, value, color }[] |
| `size` | `number` | `140` | Size of the component. |
| `title` | `string` | – | Heading text. |
