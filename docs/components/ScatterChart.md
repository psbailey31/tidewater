# ScatterChart

Each point is a pair of numbers, such as latency against request rate. Groups get their own shape and colour.

**Use it for:** Looking for a relationship between two measures, or outliers. For a trend over time use LineChart.

**Use something else:** Use BubbleChart when each point also has a size.

## Example

```tsx
import { ScatterChart } from "@psbailey/tidewater";

export function ScatterChartExample() {
  return (
    <ScatterChart title="Latency against request rate" xLabel="Requests per second" yLabel="p95 latency (ms)" format={(v) => `${Math.round(v)} ms`}
      points={[
        ...Array.from({ length: 22 }, (_, k) => ({ x: 40 + k * 18, y: 80 + k * 6 + ((k * 37) % 23), group: "API", label: `api-${k + 1}` })),
        ...Array.from({ length: 14 }, (_, k) => ({ x: 60 + k * 25, y: 210 - k * 3 + ((k * 53) % 41), group: "Worker", label: `worker-${k + 1}` })),
      ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `points` (required) | `ScatterPoint[]` | – | { x, y, label?, group?, size? }[]. |
| `format` | `((v: number) => string)` | – | Formats y values in the readout and summary. |
| `formatSize` | `((v: number) => string)` | – | Formats the bubble size in the readout. |
| `formatX` | `((v: number) => string)` | – | Formats x values. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | – | Heading text. |
| `xLabel` | `string` | – | Name of the x axis, used in the readout and summary. |
| `yLabel` | `string` | – | Name of the y axis. |

## Keyboard and accessibility

- Focus the chart and use the arrow keys to step through points from left to right. The readout gives x, y and group.
- Groups differ by shape as well as colour.
- Screen readers always get a plain-English summary; the summary prop shows it as text. It states the correlation in words.
