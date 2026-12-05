# HalftoneChart

Dot-matrix columns. A decorative take on a bar chart for hero numbers.

## Example

```tsx
import { HalftoneChart } from "@psbailey/tidewater";

const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = RUNS.map((_, h) => `${String(h).padStart(2, "0")}:00`);

export function HalftoneChartExample() {
  return <HalftoneChart data={RUNS} rows={10} labels={["00", "06", "12", "18", "24"]} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `number[]` | – | Values to plot, in order. |
| `labels` | `string[]` | – | Axis labels, spread evenly. |
| `rows` | `number` | `12` | Dots per column. |
