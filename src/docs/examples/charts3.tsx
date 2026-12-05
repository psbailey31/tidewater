import { FunnelChart, SankeyChart } from "../../lib";

// #region FunnelChart
export function FunnelChartExample() {
  return (
    <FunnelChart title="Trial to paid, last 30 days" stages={[
      { label: "Signed up", value: 4820 },
      { label: "Connected a source", value: 2910 },
      { label: "First run", value: 2240 },
      { label: "Invited a teammate", value: 860 },
      { label: "Paid", value: 412 },
    ]} />
  );
}
// #endregion

// #region SankeyChart
export function SankeyChartExample() {
  return (
    <SankeyChart title="Where runs go" format={(v) => `${v.toLocaleString()} runs`} colors={{ Failed: "var(--bad)", Retried: "var(--warn)" }} links={[
      { source: "Scheduled", target: "Queued", value: 6200 },
      { source: "Webhook", target: "Queued", value: 2400 },
      { source: "Manual", target: "Queued", value: 700 },
      { source: "Queued", target: "Done", value: 8300 },
      { source: "Queued", target: "Retried", value: 720 },
      { source: "Queued", target: "Failed", value: 280 },
      { source: "Retried", target: "Done", value: 610 },
      { source: "Retried", target: "Failed", value: 110 },
    ]} />
  );
}
// #endregion
