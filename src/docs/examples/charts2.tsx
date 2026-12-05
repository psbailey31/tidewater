import { AreaChart, CalendarHeatmap, ChartGroup, Gauge, Legend, LineChart, Meter, MultiLineChart, RangeSelect, SERIES_COLORS, StackedAreaChart, StackedBarChart, inRange, useChartGroup } from "../../lib";

// #region MultiLineChart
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
// #endregion

// #region StackedBarChart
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
// #endregion

// #region CalendarHeatmap
export function CalendarHeatmapExample() {
  const values: Record<string, number> = {};
  const d = new Date();
  for (let i = 0; i < 182; i++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    values[key] = weekend ? (i * 7) % 3 : 4 + ((i * 13) % 9);
  }
  return <CalendarHeatmap values={values} weeks={26} label="Failed runs per day" format={(v) => `${v} failed`} />;
}
// #endregion

// #region Gauge
export function GaugeExample() {
  return (
    <div className="row" style={{ gap: 28 }}>
      <Gauge value={62} label="NetSuite quota" warnAt={80} badAt={95} />
      <Gauge value={94} label="Stripe quota" warnAt={80} badAt={90} />
    </div>
  );
}
// #endregion

// #region Meter
export function MeterExample() {
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 380 }}>
      <Meter label="Seats" value={8} max={10} warnAt={8} badAt={10} format={(v) => `${v} of 10`} />
      <Meter label="Log storage" value={4.2} max={20} warnAt={15} badAt={19} format={(v) => `${v} GB of 20 GB`} />
    </div>
  );
}
// #endregion

// #region StackedAreaChart
export function StackedAreaChartExample() {
  const hours = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
  const series = [
    { label: "Web", data: hours.map((_, i) => Math.round(40 + 25 * Math.sin(i / 4))) },
    { label: "API", data: hours.map((_, i) => Math.round(60 + 30 * Math.sin((i - 3) / 4))) },
    { label: "Batch", data: hours.map((_, i) => (i > 1 && i < 6 ? 70 : 12)) },
  ];
  return <StackedAreaChart series={series} labels={["00", "06", "12", "18", "24"]} pointLabels={hours} legend format={(v) => `${v} req/s`} title="Requests by service" />;
}
// #endregion

// #region ChartLimits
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
// #endregion

// #region ChartZoom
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
// #endregion
