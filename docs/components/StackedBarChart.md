# StackedBarChart

Bars split into parts, such as done, retried and failed per day.

## Example

```tsx
import { Legend, SERIES_COLORS, StackedBarChart } from "@psbailey/tidewater";

export function StackedBarChartExample() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const series = [
    { label: "Done", data: [300, 280, 322, 340, 290, 110, 90] },
    { label: "Retried", data: [10, 14, 12, 9, 8, 6, 4], color: "var(--warn)" },
    { label: "Failed", data: [2, 4, 6, 6, 3, 4, 2], color: "var(--bad)" },
  ];
  return (
    <>
      <Legend items={series.map((s, i) => ({ label: s.label, color: s.color ?? SERIES_COLORS[i] }))} />
      <StackedBarChart series={series} labels={days} format={(v) => `${v} runs`} title="Runs per day" />
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `labels` (required) | `string[]` | – | One label per bar. |
| `series` (required) | `Series[]` | – | { label, data, color? }[]. Use the status colours for status parts. |
| `animate` | `boolean` | – | When the data changes, the series glide to the new values. On by default; off with reduced motion. |
| `format` | `((v: number) => string)` | `(v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1))` |  |
| `markers` | `ChartMarker[]` | – | Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. |
| `summary` | `string \| boolean` | – | Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. |
| `title` | `string` | `Stacked bar chart` | Heading text. |
