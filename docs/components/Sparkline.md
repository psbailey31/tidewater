# Sparkline

A tiny inline trend with no axes.

## Example

```tsx
import { Sparkline } from "@psbailey/tidewater";

const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = RUNS.map((_, h) => `${String(h).padStart(2, "0")}:00`);

export function SparklineExample() {
  return <span className="row">Last 24 runs <Sparkline data={RUNS} /></span>;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `number[]` | – | Values to plot, in order. |
| `height` | `number` | `28` | Pixels. |
| `title` | `string` | – | Heading text. |
| `width` | `number` | `96` | Pixels or any CSS length. |
