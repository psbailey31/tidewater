# Histogram

Counts how many values fall into each range, so the shape of a spread is visible.

**Use it for:** Response times, order values, file sizes. Pass the raw values, not counts.

**Use something else:** Use BarChart when the categories are already named.

## Example

```tsx
import { Histogram } from "@psbailey/tidewater";

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const rand = rnd(7);
const latencies = Array.from({ length: 400 }, () => Math.round(40 + (-Math.log(1 - rand())) * 55));
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const traffic = week.map((_, d) => Array.from({ length: 24 }, (_, h) => {
  const office = d < 5 && h >= 8 && h <= 18 ? 60 + (h === 11 || h === 15 ? 30 : 0) : 8;
  return Math.round(office + rand() * 14);
}));
let price = 120;
const candles = Array.from({ length: 24 }, (_, k) => {
  const open = price, close = Math.max(60, open + (rand() - 0.46) * 9);
  price = close;
  return { label: `D${k + 1}`, open: +open.toFixed(1), close: +close.toFixed(1), high: +(Math.max(open, close) + rand() * 4).toFixed(1), low: +(Math.min(open, close) - rand() * 4).toFixed(1) };
});

export function HistogramExample() {
  return <Histogram title="Response times, last hour" values={latencies} unit="ms" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `values` (required) | `number[]` | – | The raw values. The chart counts them. |
| `animate` | `boolean` | – | When values change, the bars glide to the new counts. On by default; off with reduced motion. |
| `bins` | `number \| number[]` | – | A number to aim for (edges are rounded to tidy numbers), or exact edges such as [0, 100, 250, 500]. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats the range edges and the summary. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Histogram` | Heading text. |
| `unit` | `string` | – | What the values measure, such as "ms". Shown under the axis. |

## Keyboard and accessibility

- Focus the chart and use Left and Right to read each range with its count and share.
- Screen readers always get a plain-English summary; the summary prop shows it as text. It gives the median, mean and most common range.
