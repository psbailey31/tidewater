import { CalendarHeatmap, Gauge, Legend, Meter, MultiLineChart, SERIES_COLORS, StackedBarChart } from "../../lib";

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
