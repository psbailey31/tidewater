import { useState } from "react";
import {
  AreaChart, BarChart, Button, DashboardGrid, Donut, Icon, LineChart, StackedBarChart, StatusChip, WorldMap, describeSeries, toCSV, useDashboardLayout,
} from "../../lib";
import type { DashboardWidget, GridItem } from "../../lib";

// #region ChartSummaries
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
// #endregion

// #region DashboardGrid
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
// #endregion
