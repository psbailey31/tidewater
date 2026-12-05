# ChartSummaries

Every chart describes itself in a sentence worked out from its numbers: the overall change, peak and low, unusual points and a recent run.

**Use it for:** Always on for screen readers. Add summary to show it under the chart, which helps anyone skimming a dashboard. Pass a string to write your own.

## Example

```tsx
import { BarChart, LineChart, StackedBarChart, describeSeries } from "@psbailey/tidewater";

export function ChartSummariesExample() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const runs = [212, 240, 236, 980, 268, 255, 250];
  const latency = [180, 176, 182, 179, 181, 178, 180];
  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* summary shows the sentence; screen readers get it either way. */}
      <BarChart data={runs} labels={days} title="Runs per day" summary />
      <LineChart data={latency} labels={days} title="p95 latency" format={(v) => `${v} ms`} summary />
      <StackedBarChart labels={days} title="Runs" summary series={[
        { label: "Done", data: [300, 280, 322, 340, 290, 110, 90] },
        { label: "Failed", data: [2, 4, 6, 6, 3, 4, 2], color: "var(--bad)" },
      ]} />
      <p className="tw-sub" style={{ margin: 0 }}>Without a chart: {describeSeries([12, 14, 15, 17, 19, 22], { name: "Sign-ups", pointLabels: days })}</p>
    </div>
  );
}
```

## Hook

```ts
summary?: boolean | string   on LineChart, AreaChart, BarChart, TideChart, MultiLineChart, StackedBarChart

describeSeries(data, { name?, pointLabels?, format? }) → string
describeSeriesGroup(series, { name?, format? }) → string
describeParts(parts, { name?, format? }) → string
seriesStats(data) → { first, last, min, max, trend, change, outliers, streak, … }
```

## Keyboard and accessibility

- The sentence is linked to the chart with aria-describedby, so it is read when the chart gets focus.
- No AI and no network: the same numbers always give the same sentence.
