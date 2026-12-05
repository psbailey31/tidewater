# LineChart

A trend over time.

## Example

```tsx
import { LineChart } from "@psbailey/tidewater";

const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = RUNS.map((_, h) => `${String(h).padStart(2, "0")}:00`);

export function LineChartExample() {
  return <LineChart data={RUNS} labels={["00", "06", "12", "18", "24"]} pointLabels={HOURS} title="Runs per hour" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `number[]` | – | Values to plot, in order. |
| `animate` | `boolean` | – | When the data changes, lines and bars glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | – | Formats the value in the readout. |
| `labels` | `string[]` | – | Axis labels, spread evenly. |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. |
| `onZoom` | `((zoom: ChartZoom) => void)` | – | Called with the first and last point of a selection made by dragging across the chart, or Shift + arrow keys then Enter. Turns zoom on. |
| `pointLabels` | `string[]` | – | Name of each point, e.g. hours or dates. Falls back to the point number. |
| `summary` | `string \| boolean` | – | Plain-English description worked out from the data ("rose 18% from 212 to 250, peaking on Tue"). Always given to screen readers. true also shows it under the chart, a string replaces it, false turns it off. |
| `thresholds` | `ChartThreshold[]` | – | Limit lines, such as an SLO: [{ value: 99.9, label: "SLO", kind: "min" }]. The scale grows to include them, and the summary says where they were breached. |
| `times` | `(string \| number \| Date)[]` | – | When each point happened, one per point. Inside a ChartGroup, zooming then sets the group's range so linked charts follow. |
| `title` | `string` | – | Accessible name of the chart. |
| `yAxis` | `boolean` | – | Value labels on the left edge. On by default. |

## Keyboard and accessibility

- Same keyboard readout as TideChart.
