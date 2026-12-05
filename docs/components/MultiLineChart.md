# MultiLineChart

Several lines on one scale, such as today against last week.

## Example

```tsx
import { Legend, MultiLineChart, SERIES_COLORS } from "@psbailey/tidewater";

export function MultiLineChartExample() {
  const hours = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
  const wave = (k: number) => hours.map((_, i) => Math.round(20 + 18 * Math.sin((i - 6 + k) / 3.5) + (i % 5) * 2));
  const series = [{ label: "Today", data: wave(0) }, { label: "Last Tuesday", data: wave(2) }, { label: "Median", data: wave(1).map((v) => v - 4) }];
  return (
    <>
      <Legend items={series.map((s, i) => ({ label: s.label, color: SERIES_COLORS[i] }))} />
      <MultiLineChart series={series} labels={["00", "06", "12", "18", "24"]} pointLabels={hours} title="Runs per hour" />
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `series` (required) | `Series[]` | – | { label, data, color? }[]. Colours default to --chart-1 … --chart-5. |
| `animate` | `boolean` | – | When the data changes, the series glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` |  |
| `labels` | `string[]` | – | Axis labels, spread evenly. |
| `legend` | `boolean` | – | Shows a legend above the chart. Pressing a name hides or shows that series, and the scale, readout and summary follow. At least one series stays visible. |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. |
| `onZoom` | `((zoom: ChartZoom) => void)` | – | Called with the first and last point of a selection made by dragging across the chart, or Shift + arrow keys then Enter. Turns zoom on. |
| `pointLabels` | `string[]` | – |  |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `thresholds` | `ChartThreshold[]` | – | Limit lines, such as an SLO: [{ value: 99.9, label: "SLO", kind: "min" }]. The scale grows to include them, and the summary says where they were breached. |
| `times` | `(string \| number \| Date)[]` | – | When each point happened, one per point. Inside a ChartGroup, zooming then sets the group's range so linked charts follow. |
| `title` | `string` | `Line chart` | Heading text. |

## Keyboard and accessibility

- Focus the chart and use Left and Right. The readout lists every series.
