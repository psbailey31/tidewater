import { BubbleChart, BulletChart, CandlestickChart, HeatGrid, Histogram, RadarChart, ScatterChart, Treemap, WaterfallChart } from "../../lib";

// #region setup
const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const rand = rnd(7);
const latencies = Array.from({ length: 400 }, () => Math.round(40 + (-Math.log(1 - rand())) * 55));
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const traffic = week.map((_, d) => Array.from({ length: 24 }, (_, h) => {
  const office = d < 5 && h >= 8 && h <= 18 ? 60 + (h === 11 || h === 15 ? 30 : 0) : 8;
  return Math.round(office + rand() * 14);
}));
let price = 120;
const candles = Array.from({ length: 24 }, (_, k) => {
  const open = price, close = Math.max(60, open + (rand() - 0.46) * 9);
  price = close;
  return { label: `D${k + 1}`, open: +open.toFixed(1), close: +close.toFixed(1), high: +(Math.max(open, close) + rand() * 4).toFixed(1), low: +(Math.min(open, close) - rand() * 4).toFixed(1) };
});
// #endregion

// #region ScatterChart
export function ScatterChartExample() {
  return (
    <ScatterChart title="Latency against request rate" xLabel="Requests per second" yLabel="p95 latency (ms)" format={(v) => `${Math.round(v)} ms`}
      points={[
        ...Array.from({ length: 22 }, (_, k) => ({ x: 40 + k * 18, y: 80 + k * 6 + ((k * 37) % 23), group: "API", label: `api-${k + 1}` })),
        ...Array.from({ length: 14 }, (_, k) => ({ x: 60 + k * 25, y: 210 - k * 3 + ((k * 53) % 41), group: "Worker", label: `worker-${k + 1}` })),
      ]} />
  );
}
// #endregion

// #region BubbleChart
export function BubbleChartExample() {
  return (
    <BubbleChart title="Services by traffic, errors and cost" xLabel="Requests per second" yLabel="Error rate (%)" format={(v) => `${v}%`} formatSize={(v) => `€${v.toLocaleString()} a month`}
      points={[
        { label: "Checkout", x: 420, y: 1.8, size: 5200, group: "Core" },
        { label: "Search", x: 900, y: 0.4, size: 8800, group: "Core" },
        { label: "Auth", x: 650, y: 0.2, size: 2100, group: "Core" },
        { label: "Reports", x: 80, y: 3.1, size: 3900, group: "Back office" },
        { label: "Billing", x: 130, y: 2.2, size: 1800, group: "Back office" },
        { label: "Mailer", x: 300, y: 0.9, size: 900, group: "Back office" },
      ]} />
  );
}
// #endregion

// #region Histogram
export function HistogramExample() {
  return <Histogram title="Response times, last hour" values={latencies} unit="ms" />;
}
// #endregion

// #region WaterfallChart
export function WaterfallChartExample() {
  return (
    <WaterfallChart title="Monthly recurring revenue, April to May" format={(v) => `€${v.toLocaleString()}`} steps={[
      { label: "April", kind: "total", value: 48200 },
      { label: "New", value: 6400 },
      { label: "Upgrades", value: 2100 },
      { label: "Downgrades", value: -1300 },
      { label: "Churn", value: -3900 },
      { label: "May", kind: "total" },
    ]} />
  );
}
// #endregion

// #region HeatGrid
export function HeatGridExample() {
  return <HeatGrid title="Requests by weekday and hour" values={traffic} />;
}
// #endregion

// #region RadarChart
export function RadarChartExample() {
  return (
    <RadarChart title="Release 2.3 against 2.2" axes={["Speed", "Stability", "Coverage", "Security", "Docs", "Cost"]} max={10}
      series={[{ label: "2.3", data: [8, 7, 6, 9, 5, 7] }, { label: "2.2", data: [6, 8, 6, 7, 6, 5] }]} />
  );
}
// #endregion

// #region BulletChart
export function BulletChartExample() {
  return (
    <BulletChart title="Quarter targets" rows={[
      { label: "Revenue (k€)", value: 270, target: 250, ranges: [150, 220, 300] },
      { label: "New customers", value: 68, target: 90, ranges: [50, 75, 100] },
      { label: "Uptime (%)", value: 99.93, target: 99.95, ranges: [99, 99.9, 100], max: 100 },
      { label: "Support tickets closed", value: 410, target: 400, ranges: [250, 350, 500] },
    ]} />
  );
}
// #endregion

// #region Treemap
export function TreemapExample() {
  return (
    <Treemap title="Cloud cost by service" format={(v) => `€${v.toLocaleString()}`} items={[
      { label: "Compute", value: 5200, group: "Platform" }, { label: "Database", value: 3400, group: "Platform" },
      { label: "Storage", value: 1900, group: "Platform" }, { label: "CDN", value: 900, group: "Edge" },
      { label: "DNS", value: 120, group: "Edge" }, { label: "Logging", value: 1500, group: "Tooling" },
      { label: "Monitoring", value: 1100, group: "Tooling" }, { label: "CI", value: 760, group: "Tooling" }, { label: "Email", value: 310, group: "Edge" },
    ]} />
  );
}
// #endregion

// #region CandlestickChart
export function CandlestickChartExample() {
  return <CandlestickChart title="Share price, 24 days" format={(v) => `€${v.toFixed(2)}`} data={candles} markers={[{ at: "D9", label: "Results" }, { at: "D18", label: "Rights issue", tone: "warn" }]} />;
}
// #endregion
