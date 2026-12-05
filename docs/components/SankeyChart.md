# SankeyChart

Flows between steps, where each band's width is its volume. Columns come from each node's distance from the start.

**Use it for:** Where traffic, money or runs go: sources to outcomes, retries to results. Keep it to about 12 nodes.

**Use something else:** Links must not form a loop. For a single path, use FunnelChart.

## Example

```tsx
import { SankeyChart } from "@psbailey/tidewater";

export function SankeyChartExample() {
  return (
    <SankeyChart title="Where runs go" format={(v) => `${v.toLocaleString()} runs`} colors={{ Failed: "var(--bad)", Retried: "var(--warn)" }} links={[
      { source: "Scheduled", target: "Queued", value: 6200 },
      { source: "Webhook", target: "Queued", value: 2400 },
      { source: "Manual", target: "Queued", value: 700 },
      { source: "Queued", target: "Done", value: 8300 },
      { source: "Queued", target: "Retried", value: 720 },
      { source: "Queued", target: "Failed", value: 280 },
      { source: "Retried", target: "Done", value: 610 },
      { source: "Retried", target: "Failed", value: 110 },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `links` (required) | `SankeyLink[]` | – | { source, target, value }[]. Node names are the strings used here. |
| `colors` | `Record<string, string>` | – | Colour per node name. Others use the series colours by column. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` |  |
| `height` | `number` | `260` | Chart height in its own units, default 260. |
| `title` | `string` | `Flow` | Heading text. |

## Keyboard and accessibility

- Hovering a band names it and its volume. A hidden table lists every link for screen readers.
