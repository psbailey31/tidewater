# StackedAreaChart

Areas stacked on each other: the top edge is the total and each band is one series' share over time.

**Use it for:** Parts of a whole that changes over time, such as traffic by service. For a handful of days use StackedBarChart.

## Example

```tsx
import { StackedAreaChart } from "@psbailey/tidewater";

export function StackedAreaChartExample() {
  const hours = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
  const series = [
    { label: "Web", data: hours.map((_, i) => Math.round(40 + 25 * Math.sin(i / 4))) },
    { label: "API", data: hours.map((_, i) => Math.round(60 + 30 * Math.sin((i - 3) / 4))) },
    { label: "Batch", data: hours.map((_, i) => (i > 1 && i < 6 ? 70 : 12)) },
  ];
  return <StackedAreaChart series={series} labels={["00", "06", "12", "18", "24"]} pointLabels={hours} legend format={(v) => `${v} req/s`} title="Requests by service" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `series` (required) | `Series[]` | – | { label, data, color? }[]. Colours default to --chart-1 … --chart-5. |
| `animate` | `boolean` | – | When the data changes, the series glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` |  |
| `labels` | `string[]` | – | Axis labels, spread evenly. |
| `legend` | `boolean` | – | Shows a legend above the chart. Pressing a name hides or shows that series; at least one stays visible. |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. |
| `onZoom` | `((zoom: ChartZoom) => void)` | – | Called with the first and last point selected. Turns zoom on. |
| `pointLabels` | `string[]` | – |  |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `thresholds` | `ChartThreshold[]` | – | Limit lines compared with the stacked total. |
| `times` | `(string \| number \| Date)[]` | – | When each point happened. Inside a ChartGroup, zooming sets the group's range. |
| `title` | `string` | `Stacked area chart` | Heading text. |

## Keyboard and accessibility

- Focus the chart and use Left and Right. The readout lists every series and the total.
- The summary describes the total and how it splits.
