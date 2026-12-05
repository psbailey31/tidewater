# BarChart

Comparing a few categories.

## Example

```tsx
import { BarChart } from "@psbailey/tidewater";

export function BarChartExample() {
  const week = [312, 298, 340, 355, 301, 120, 96];
  return <BarChart data={week} highlight={3} pointLabels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} format={(v) => `${v} runs`} title="Runs per day" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `number[]` | – | Values to plot, in order. |
| `animate` | `boolean` | – | When the data changes, lines and bars glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | – | Formats the value in the readout. |
| `highlight` | `number` | – | Index of a bar to emphasise. The others fade. |
| `labels` | `string[]` | – | Axis labels, spread evenly. |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. |
| `pointLabels` | `string[]` | – | Name of each point, e.g. hours or dates. Falls back to the point number. |
| `summary` | `string \| boolean` | – | Plain-English description worked out from the data ("rose 18% from 212 to 250, peaking on Tue"). Always given to screen readers. true also shows it under the chart, a string replaces it, false turns it off. |
| `title` | `string` | – | Accessible name of the chart. |
| `yAxis` | `boolean` | – | Value labels on the left edge. On by default. |
