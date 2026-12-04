import { AreaChart, BarChart, Donut, HalftoneChart, Legend, LineChart, RidgelineChart, Sparkline, TideChart } from "../../lib";

// #region setup
const RUNS = [2, 3, 2, 4, 6, 9, 14, 22, 30, 38, 44, 40, 36, 33, 38, 42, 35, 28, 22, 18, 14, 10, 6, 4];
const HOURS = RUNS.map((_, h) => `${String(h).padStart(2, "0")}:00`);
// #endregion

// #region TideChart
export function TideChartExample() {
  return <TideChart data={RUNS} labels={["00", "06", "12", "18", "24"]} pointLabels={HOURS} format={(v) => `${v} runs`} title="Runs per hour" />;
}
// #endregion

// #region LineChart
export function LineChartExample() {
  return <LineChart data={RUNS} labels={["00", "06", "12", "18", "24"]} pointLabels={HOURS} title="Runs per hour" />;
}
// #endregion

// #region AreaChart
export function AreaChartExample() {
  return <AreaChart data={RUNS} labels={["00", "06", "12", "18", "24"]} pointLabels={HOURS} title="Runs per hour" />;
}
// #endregion

// #region BarChart
export function BarChartExample() {
  const week = [312, 298, 340, 355, 301, 120, 96];
  return <BarChart data={week} highlight={3} pointLabels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} format={(v) => `${v} runs`} title="Runs per day" />;
}
// #endregion

// #region HalftoneChart
export function HalftoneChartExample() {
  return <HalftoneChart data={RUNS} rows={10} labels={["00", "06", "12", "18", "24"]} />;
}
// #endregion

// #region RidgelineChart
export function RidgelineChartExample() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return <RidgelineChart series={days.map((d, k) => ({ label: d, data: RUNS.map((v, i) => v * (0.7 + ((i + k) % 5) / 10)) }))} />;
}
// #endregion

// #region Donut
export function DonutExample() {
  const parts = [
    { label: "Done", value: 310, color: "var(--accent)" },
    { label: "Queued", value: 22, color: "var(--warn)" },
    { label: "Failed", value: 8, color: "var(--bad)" },
  ];
  return <div className="row"><Donut parts={parts} /><Legend items={parts} /></div>;
}
// #endregion

// #region Sparkline
export function SparklineExample() {
  return <span className="row">Last 24 runs <Sparkline data={RUNS} /></span>;
}
// #endregion

// #region Legend
export function LegendExample() {
  return <Legend items={[{ label: "Runs", color: "var(--accent)" }, { label: "Failures", color: "var(--bad)" }]} />;
}
// #endregion
