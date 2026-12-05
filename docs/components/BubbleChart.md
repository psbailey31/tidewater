# BubbleChart

A scatter chart where each point also has a size, drawn as a circle whose area follows the value.

**Use it for:** Three measures at once, such as traffic, errors and cost per service. Keep it to about 15 bubbles.

**Use something else:** Use ScatterChart when there is no third measure.

## Example

```tsx
import { BubbleChart } from "@psbailey/tidewater";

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

export function BubbleChartExample() {
  return (
    <BubbleChart title="Services by traffic, errors and cost" xLabel="Requests per second" yLabel="Error rate (%)" format={(v) => `${v}%`} formatSize={(v) => `€${v.toLocaleString()} a month`}
      points={[
        { label: "Checkout", x: 420, y: 1.8, size: 5200, group: "Core" },
        { label: "Search", x: 900, y: 0.4, size: 8800, group: "Core" },
        { label: "Auth", x: 650, y: 0.2, size: 2100, group: "Core" },
        { label: "Reports", x: 80, y: 3.1, size: 3900, group: "Back office" },
        { label: "Billing", x: 130, y: 2.2, size: 1800, group: "Back office" },
        { label: "Mailer", x: 300, y: 0.9, size: 900, group: "Back office" },
      ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `points` (required) | `(ScatterPoint & { size: number; })[]` | – | { x, y, size, label?, group? }[]. size is required. |
| `format` | `((v: number) => string)` | – | Formats y values in the readout and summary. |
| `formatSize` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats the size in the readout and summary. |
| `formatX` | `((v: number) => string)` | – | Formats x values. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | – | Heading text. |
| `xLabel` | `string` | – | What the x axis is, such as "Requests per second". |
| `yLabel` | `string` | – | What the y axis is. |

## Keyboard and accessibility

- Same keyboard use as ScatterChart. The readout includes the size.
- Screen readers always get a plain-English summary; the summary prop shows it as text.
