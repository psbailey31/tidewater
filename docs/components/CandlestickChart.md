# CandlestickChart

Open, high, low and close for each period. Hollow bodies closed up, filled bodies closed down.

**Use it for:** Prices, rates or any metric with a range per period. Works inside a ChartGroup, so hover and markers link to other charts.

**Use something else:** Use LineChart if you only have one value per period.

## Example

```tsx
import { CandlestickChart } from "@psbailey/tidewater";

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

export function CandlestickChartExample() {
  return <CandlestickChart title="Share price, 24 days" format={(v) => `€${v.toFixed(2)}`} data={candles} markers={[{ at: "D9", label: "Results" }, { at: "D18", label: "Rights issue", tone: "warn" }]} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `Candle[]` | – | { label, open, high, low, close }[]. |
| `animate` | `boolean` | – | When values change, the candles glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` | Formats prices in the axis, readout and summary. |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as releases. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Candlestick chart` | Heading text. |

## Keyboard and accessibility

- Focus the chart and use Left and Right. The readout gives open, high, low, close and the change.
- Up and down differ by body fill as well as colour.
- Screen readers always get a plain-English summary; the summary prop shows it as text.
