# DashboardGrid

Widgets on a grid that people can rearrange: drag by the header, resize from the corner, or use the keyboard. Each widget can copy its data as CSV and save its chart as a PNG.

**Use it for:** Home pages and overviews that different people use differently. Save the layout with useDashboardLayout(key, default), which keeps it in localStorage and gives you a reset.

**Use something else:** For a fixed page layout, use Grid or Stack. Rearranging is only worth it when people come back to the page every day.

## Example

```tsx
import { useState } from "react";
import { AreaChart, BarChart, Button, DashboardGrid, Donut, Icon, StatusChip, WorldMap, toCSV, useDashboardLayout } from "@psbailey/tidewater";
import type { GridItem, DashboardWidget } from "@psbailey/tidewater";

const DEFAULT_LAYOUT: GridItem[] = [
  { id: "runs", x: 0, y: 0, w: 8, h: 4 },
  { id: "status", x: 8, y: 0, w: 4, h: 4 },
  { id: "map", x: 0, y: 4, w: 6, h: 4 },
  { id: "latency", x: 6, y: 4, w: 6, h: 4 },
];

export function DashboardGridExample() {
  const [editing, setEditing] = useState(false);
  const [loadedAt, setLoadedAt] = useState(() => Date.now());
  // Saved in localStorage, so the layout survives a reload. reset() goes back to the default.
  const [layout, setLayout, reset] = useDashboardLayout("tw-docs-dashboard", DEFAULT_LAYOUT);
  const [hidden, setHidden] = useState<string[]>([]);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const runs = [312, 284, 330, 346, 295, 120, 96];
  const rows = days.map((d, i) => ({ day: d, runs: runs[i] }));
  const widgets: DashboardWidget[] = [
    // updatedAt shows how fresh the data is; after staleAfter the widget dims.
    { id: "runs", title: "Runs per day", subtitle: "Last 7 days", updatedAt: loadedAt, staleAfter: 60_000, onRefresh: () => setLoadedAt(Date.now()),
      content: <BarChart data={runs} labels={days} title="Runs per day" summary />,
      csv: () => toCSV(rows, [{ key: "day", header: "Day", render: (r) => r.day }, { key: "runs", header: "Runs", render: (r) => r.runs }]) },
    { id: "status", title: "Run outcomes", content: (
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <Donut title="Run outcomes" parts={[{ label: "Done", value: 1640, color: "var(--ok)" }, { label: "Retried", value: 96, color: "var(--warn)" }, { label: "Failed", value: 27, color: "var(--bad)" }]} />
        <div className="row"><StatusChip status="done" /><StatusChip status="failed" /></div>
      </div>
    ) },
    { id: "map", title: "Where runs start", content: <WorldMap values={{ IE: 420, GB: 238, US: 912, DE: 173 }} legend={false} title="Where runs start" />, minW: 4 },
    { id: "latency", title: "p95 latency", subtitle: "ms", content: <AreaChart data={[180, 176, 190, 210, 181, 178, 180]} labels={days} format={(v) => `${v} ms`} title="p95 latency" />, minW: 3 },
  ].filter((w) => !hidden.includes(w.id));
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        {editing && <Button size="sm" variant="ghost" onClick={() => { reset(); setHidden([]); }}>Reset layout</Button>}
        <Button size="sm" variant={editing ? "primary" : "default"} icon={<Icon name={editing ? "check" : "edit"} />} onClick={() => setEditing(!editing)}>
          {editing ? "Done" : "Edit layout"}
        </Button>
      </div>
      <DashboardGrid widgets={widgets} layout={layout} onLayoutChange={setLayout} editable={editing}
        onRemove={(id) => setHidden((h) => [...h, id])} rowHeight={64} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `widgets` (required) | `DashboardWidget[]` | – | { id, title, subtitle?, content, actions?, csv?, png?, updatedAt?, staleAfter?, onRefresh?, refreshing?, error?, defaultSize?, minW?, minH?, maxW?, maxH? }[]. updatedAt shows freshness in the header; stale widgets dim. |
| `columns` | `number` | `12` | Grid columns, default 12. |
| `editable` | `boolean` | `false` | Turns on dragging, resizing and the keyboard controls. |
| `fullscreen` | `boolean` | `true` | Adds "Full screen" to each widget menu, which shows that widget over the whole page. Set false to hide it. |
| `gap` | `number` | `12` |  |
| `label` | `string` | `Dashboard` | Accessible name. |
| `layout` | `GridItem[]` | – | { id, x, y, w, h }[] in grid cells. Widgets missing from it are placed below the rest. |
| `onLayoutChange` | `((layout: GridItem[]) => void)` | – |  |
| `onRemove` | `((id: string) => void)` | – | Adds "Remove" to each widget menu. |
| `rowHeight` | `number` | `72` | Pixels per row, default 72. |
| `stackBelow` | `number` | `640` | Width in pixels under which widgets stack, default 640. |

## Hook

```ts
const [layout, setLayout, reset] = useDashboardLayout("home", DEFAULT_LAYOUT);
moveInLayout(layout, id, { x, y }) and compactLayout(layout) are exported for your own controls.
svgToPng(svg) and downloadElementPng(element, name) save any chart or map as an image.
```

## Keyboard and accessibility

- In edit mode each widget has a grip button: arrow keys move it one cell, Shift with the arrow keys resizes it, and the new position is announced.
- Below 640px wide the widgets stack in one column and editing is off.
