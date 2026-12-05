# WaterfallChart

Steps that add to and subtract from a running total, from a start to a result.

**Use it for:** How revenue became profit, or why a metric changed between two periods.

**Use something else:** For a plain change over time use LineChart.

## Example

```tsx
import { WaterfallChart } from "@psbailey/tidewater";

export function WaterfallChartExample() {
  return (
    <WaterfallChart title="Monthly recurring revenue, April to May" format={(v) => `€${v.toLocaleString()}`} steps={[
      { label: "April", kind: "total", value: 48200 },
      { label: "New", value: 6400 },
      { label: "Upgrades", value: 2100 },
      { label: "Downgrades", value: -1300 },
      { label: "Churn", value: -3900 },
      { label: "May", kind: "total" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` (required) | `WaterfallStep[]` | – | { label, value?, kind? }[]. kind: "total" draws the running total from zero. Give the first total a value to set the start. |
| `animate` | `boolean` | – | When values change, the bars glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats values in the axis, readout and summary. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Waterfall chart` | Heading text. |

## Keyboard and accessibility

- Focus the chart and use Left and Right. The readout gives the change and the running total.
- Increases and decreases carry a + or − sign as text, not only colour.
- Screen readers always get a plain-English summary; the summary prop shows it as text.
