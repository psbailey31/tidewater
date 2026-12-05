# RidgelineChart

Several series stacked, to compare shapes, such as each weekday's load.

## Example

```tsx
import { RidgelineChart } from "@psbailey/tidewater";

const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = RUNS.map((_, h) => `${String(h).padStart(2, "0")}:00`);

export function RidgelineChartExample() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return <RidgelineChart series={days.map((d, k) => ({ label: d, data: RUNS.map((v, i) => v * (0.7 + ((i + k) % 5) / 10)) }))} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `series` (required) | `{ label: string; data: number[]; }[]` | – | { label, data }[], one ridge each. |
| `overlap` | `number` | `1.8` | How far each ridge rises into the one above. |
