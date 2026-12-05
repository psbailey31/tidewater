# Legend

Colour key for any chart.

## Example

```tsx
import { Legend } from "@psbailey/tidewater";

export function LegendExample() {
  return <Legend items={[{ label: "Runs", color: "var(--accent)" }, { label: "Failures", color: "var(--bad)" }]} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `{ label: string; color: string; }[]` | – | The entries to show. |
