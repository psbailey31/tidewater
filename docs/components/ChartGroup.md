# ChartGroup

Charts that work together: hovering one shows the same point on all of them, markers such as deploys appear on every chart, and one date range drives the group.

**Use it for:** Dashboards where several charts cover the same time span. Give the charts the same pointLabels (or one label per point) so points match by name; charts without names match by position.

**Use something else:** For a single chart, pass markers to it directly; no group needed.

## Example

```tsx
import { useState, useMemo } from "react";
import { BarChart, ChartGroup, LineChart, MultiLineChart, RangeSelect, StackedBarChart, rangeFromPreset } from "@psbailey/tidewater";
import type { ChartMarker, ChartRange } from "@psbailey/tidewater";

/* Example data for a range: one point per hour up to two days, one per day after that. */
function dataFor(range: ChartRange) {
  const span = +range.end - +range.start, hourly = span <= 2 * 864e5;
  const step = hourly ? 36e5 : 864e5, n = Math.max(2, Math.round(span / step));
  const names = Array.from({ length: n }, (_, i) => {
    const d = new Date(+range.end - (n - 1 - i) * step);
    return hourly ? `${String(d.getHours()).padStart(2, "0")}:00` : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  });
  const wave = (k: number, base: number) => names.map((_, i) => Math.round(base + base * 0.35 * Math.sin(i / 2.2 + k) + (i % 4) * base * 0.04));
  return { names, runs: wave(0, 320), failed: wave(2, 9), p95: wave(1, 180), p50: wave(1.3, 90) };
}

export function ChartGroupExample() {
  const [range, setRange] = useState(() => rangeFromPreset("7d"));
  const d = useMemo(() => dataFor(range), [range]);
  // Markers name a point, so they land in the right place whatever the range.
  const at = (f: number) => d.names[Math.floor(d.names.length * f)];
  const markers: ChartMarker[] = [{ at: at(0.35), label: "Deploy v2.3" }, { at: at(0.72), label: "Stripe outage", tone: "bad" }];
  const ticks = d.names.filter((_, i) => i % Math.ceil(d.names.length / 6) === 0);
  return (
    // Hover any chart and the others show the same point. The range buttons drive every chart.
    <ChartGroup range={range} onRangeChange={setRange} markers={markers}>
      <div style={{ display: "grid", gap: 16 }}>
        <RangeSelect presets={["24h", "7d", "30d", "90d"]} custom />
        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
          <LineChart data={d.runs} pointLabels={d.names} labels={ticks} title="Runs" />
          <BarChart data={d.failed} pointLabels={d.names} labels={ticks} title="Failed runs" />
          <MultiLineChart series={[{ label: "p95", data: d.p95 }, { label: "p50", data: d.p50 }]} pointLabels={d.names} labels={ticks} title="Latency" format={(v) => `${v} ms`} />
          <StackedBarChart labels={d.names} title="Outcomes" series={[{ label: "Done", data: d.runs }, { label: "Failed", data: d.failed, color: "var(--bad)" }]} />
        </div>
      </div>
    </ChartGroup>
  );
}
```

## ChartGroup props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultRange` | `"1h" \| "24h" \| "7d" \| "30d" \| "90d" \| "12m"` | `7d` | Preset the group starts with when uncontrolled: 1h, 24h, 7d, 30d, 90d or 12m. |
| `markers` | `ChartMarker[]` | `[]` | { at, label, tone? }[]. at is a point's name in pointLabels or its position from 0. |
| `onRangeChange` | `((r: ChartRange) => void)` | – | Called when RangeSelect picks a range. Load or filter your data here. |
| `range` | `ChartRange` | – | { preset, start, end }. Controlled; leave out to let the group keep its own. |

## RangeSelect props

| Prop | Type | Default | Description |
|---|---|---|---|
| `custom` | `boolean` | `false` | RangeSelect: adds a date range picker for any range. |
| `label` | `string` | `Date range` | Accessible name. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `onChange` | `((r: ChartRange) => void)` | – | Called with the new value. |
| `presets` | `("1h" \| "24h" \| "7d" \| "30d" \| "90d" \| "12m")[]` | `["24h", "7d", "30d", "90d"]` | RangeSelect: which presets to offer. |
| `value` | `ChartRange` | – | Current value (controlled). |

## Hook

```ts
useChartGroup() → { range, setRange, markers } inside a group
rangeFromPreset("30d") → { preset, start, end }
inRange(date, range) → boolean, for filtering rows

Every chart also takes markers={[...]} and animate={false} on its own.
```

## Keyboard and accessibility

- Each chart's summary lists the markers, such as "Marked: Deploy v2.3 (4 Dec)".
- Only the chart you are using announces values; the others show the crosshair silently.
- RangeSelect is a labelled radio group; the custom range uses the date range picker.
