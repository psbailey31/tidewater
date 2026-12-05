# ChartZoom

Drag across a chart to zoom into a range. Inside a ChartGroup the group's range changes, so linked charts follow.

**Use it for:** Time series where people look for a spike and then want the detail. Give each chart times, one per point, and filter your data with inRange.

**Use something else:** Use RangeSelect alone when presets are enough.

## Example

```tsx
import { AreaChart, ChartGroup, LineChart, RangeSelect, inRange, useChartGroup } from "@psbailey/tidewater";

function Zoomed() {
  const group = useChartGroup();
  const start = new Date(2026, 10, 1);
  const days = Array.from({ length: 30 }, (_, i) => new Date(+start + i * 864e5));
  const names = days.map((d) => `${d.getDate()} Nov`);
  const runs = days.map((_, i) => 200 + Math.round(50 * Math.sin(i / 3)) + (i % 7 === 5 ? -60 : 0));
  const fails = days.map((_, i) => 4 + ((i * 7) % 11));
  const keep = days.map((d) => (group ? inRange(d, group.range) : true));
  const pick = <T,>(xs: T[]) => (keep.some(Boolean) ? xs.filter((_, i) => keep[i]) : xs);
  return (
    <>
      <p className="muted">Drag across a chart to zoom, or focus it and press Shift and the arrow keys, then Enter. Both charts follow.</p>
      <LineChart data={pick(runs)} pointLabels={pick(names)} times={pick(days)} title="Runs" />
      <AreaChart data={pick(fails)} pointLabels={pick(names)} times={pick(days)} title="Failures" />
    </>
  );
}
export function ChartZoomExample() {
  return (
    <ChartGroup defaultRange="30d">
      <RangeSelect presets={["7d", "30d"]} />
      <Zoomed />
    </ChartGroup>
  );
}
```

## Hook

```ts
times={Date[]}   one per point; sets the surrounding ChartGroup's range
onZoom={({ from, to, start?, end? }) => …}   on every chart; also turns zoom on outside a group

The chart does not slice your data. Read the range with useChartGroup() and filter with inRange(date, range), or use onZoom.

useChartGroup() also returns zoomed and zoomOut() for your own button.
```

## Keyboard and accessibility

- Without a mouse, focus the chart, hold Shift with Left and Right to select, then press Enter. Escape cancels.
- The selection is announced, and so is the result: "Zoomed to 12 Nov through 19 Nov."
- To zoom out, press the Zoom out button that RangeSelect shows, or double-click a chart. Each press steps back one zoom. Choosing a preset starts over.
