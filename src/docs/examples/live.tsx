import { useMemo, useState } from "react";
import {
  AnimatedNumber, AreaChart, BarChart, Button, ChartGroup, Freshness, Icon, LineChart, MultiLineChart, RangeSelect, StackedBarChart, Switch, rangeFromPreset, useLiveData,
} from "../../lib";
import type { ChartMarker, ChartRange } from "../../lib";

// #region setup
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
// #endregion

// #region ChartGroup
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
// #endregion

// #region LiveData
/* A pretend API: queue depth and throughput, drifting a little each call. */
let depth = 140, rate = 52;
const history: number[] = Array.from({ length: 20 }, (_, i) => 40 + Math.round(12 * Math.sin(i / 3)));
async function fetchQueue(failing: boolean) {
  await new Promise((r) => setTimeout(r, 400));
  if (failing) throw new Error("HTTP 503");
  depth = Math.max(0, depth + Math.round((Math.random() - 0.5) * 40));
  rate = Math.max(5, rate + Math.round((Math.random() - 0.5) * 10));
  history.push(rate); history.shift();
  return { depth, rate, history: [...history] };
}

export function LiveDataExample() {
  const [paused, setPaused] = useState(false);
  const [failing, setFailing] = useState(false);
  // Reloads every 3 s while the tab is visible; stale after 8 s without a good load.
  const live = useLiveData(() => fetchQueue(failing), { interval: 3000, staleAfter: 8000, enabled: !paused });
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Freshness updatedAt={live.updatedAt} staleAfter={8000} refreshing={live.refreshing} onRefresh={() => void live.refresh()} error={live.error?.message} />
        <div className="row">
          <Switch label="Pause updates" checked={paused} onChange={setPaused} /><span className="tw-sub" aria-hidden="true">Pause</span>
          <Switch label="Make the API fail" checked={failing} onChange={setFailing} /><span className="tw-sub" aria-hidden="true">Make the API fail</span>
        </div>
      </div>
      <div className="row" style={{ gap: 32 }}>
        <div><div className="tw-sub">Queue depth</div><AnimatedNumber value={live.data?.depth ?? 0} className="live-kpi" /></div>
        <div><div className="tw-sub">Runs per minute</div><AnimatedNumber value={live.data?.rate ?? 0} className="live-kpi" /></div>
      </div>
      {/* Charts glide to new values instead of redrawing. */}
      <AreaChart data={live.data?.history ?? history} title="Runs per minute" format={(v) => `${Math.round(v)}/min`} />
      <span className="tw-sub">Pause for 8 seconds to see the data marked stale.</span>
    </div>
  );
}
// #endregion

// #region Freshness
export function FreshnessExample() {
  const [at, setAt] = useState(() => Date.now() - 20_000);
  const [busy, setBusy] = useState(false);
  const refresh = () => { setBusy(true); setTimeout(() => { setAt(Date.now()); setBusy(false); }, 900); };
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "start" }}>
      <Freshness updatedAt={at} onRefresh={refresh} refreshing={busy} />
      <Freshness updatedAt={Date.now() - 6 * 60_000} staleAfter={5 * 60_000} />
      <Freshness updatedAt={Date.now() - 90_000} error="last refresh failed: HTTP 503" />
      <Freshness updatedAt={null} />
      <Button size="sm" variant="ghost" icon={<Icon name="history" />} onClick={() => setAt(Date.now() - 3 * 60_000)}>Pretend it was 3 minutes ago</Button>
    </div>
  );
}
// #endregion
