# ChartLimits

Limit lines, a second y-axis and a legend that hides series. They work on the line, area, bar and stacked charts.

**Use it for:** Use thresholds for an SLO, quota or budget. Use axis: "right" on a MultiLineChart series when its unit differs from the others, such as milliseconds against requests. Use legend when a chart has several series and people want to look at one.

**Use something else:** Two charts in a ChartGroup read better than a second axis when the series are unrelated.

## Example

```tsx
import { LineChart, MultiLineChart } from "@psbailey/tidewater";

export function ChartLimitsExample() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const latency = [182, 190, 176, 240, 210, 170, 168];
  const requests = [12400, 13100, 12800, 9800, 11200, 6400, 5900];
  return (
    <>
      <LineChart data={latency} labels={days} pointLabels={days} title="p95 latency (ms)" format={(v) => `${v} ms`}
        thresholds={[{ value: 200, label: "SLO 200 ms" }]} />
      <MultiLineChart
        series={[{ label: "Latency (ms)", data: latency }, { label: "Requests", data: requests, axis: "right" }]}
        labels={days} pointLabels={days} legend title="Latency and traffic" />
    </>
  );
}
```

## Hook

```ts
thresholds={[{ value, label, kind?: "max" | "min", tone? }]}   on LineChart, AreaChart, BarChart, MultiLineChart, StackedBarChart, StackedAreaChart
series={[{ label, data, axis?: "right" }]}   on MultiLineChart
legend   on MultiLineChart, StackedBarChart, StackedAreaChart

The scale grows to include the limits. kind "min" means the value should stay above the line, as for an availability target. Limits use the left axis.
```

## Keyboard and accessibility

- Each limit appears in the chart summary, with the points where it was breached.
- Limit lines are dashed and labelled, and right-axis series are dashed too, so neither depends on colour.
- Legend entries are toggle buttons. A hidden series has a hollow swatch and a struck-through name.
