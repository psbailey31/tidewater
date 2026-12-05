import { useState } from "react";
import { CronBuilder, IncidentTimeline, PipelineGraph, SloBurnDown, UptimeBar, parseCron } from "../../lib";
import type { Incident, PipelineStep, SloDay, UptimeDay } from "../../lib";

// #region setup
const minutesAgo = (m: number) => new Date(Date.now() - m * 60000);
const STEPS: PipelineStep[] = [
  { id: "checkout", name: "Checkout", status: "success", duration: 4000 },
  { id: "lint", name: "Lint", status: "success", duration: 21000, deps: ["checkout"] },
  { id: "test", name: "Unit tests", status: "success", duration: 94000, deps: ["checkout"] },
  { id: "e2e", name: "End-to-end", status: "failed", duration: 212000, deps: ["test"] },
  { id: "build", name: "Build image", status: "success", duration: 58000, deps: ["lint", "test"] },
  { id: "deploy", name: "Deploy to staging", status: "skipped", deps: ["build", "e2e"] },
  { id: "notify", name: "Notify team", status: "running", deps: ["deploy"] },
];
const UPTIME: UptimeDay[] = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(Date.now() - (59 - i) * 864e5);
  if (i === 14) return { date, status: "down", uptime: 91.2, note: "Database failover" };
  if (i === 15 || i === 41) return { date, status: "degraded", uptime: 99.1, note: "Slow responses from the search service" };
  if (i === 3) return { date, status: "unknown" };
  return { date, status: "up", uptime: 100 };
});
const SLO_DAYS: SloDay[] = [2, 3, 1, 0, 4, 2, 31, 22, 6, 3, 2, 18].map((bad) => ({ total: 4000, bad }));
const INCIDENTS: Incident[] = [
  { id: "i3", title: "Checkout is slow for some customers", severity: "major", status: "monitoring", start: minutesAgo(95), affected: ["Checkout", "Payments"],
    updates: [
      { at: minutesAgo(95), status: "investigating", text: "We are seeing slow payment confirmations and are looking into it." },
      { at: minutesAgo(70), status: "identified", text: "A connection pool on the payments database was running out of connections." },
      { at: minutesAgo(25), status: "monitoring", text: "The pool size is raised and response times are back to normal. We are watching it." },
    ] },
  { id: "i2", title: "Email receipts delayed", severity: "minor", status: "resolved", start: minutesAgo(60 * 30), end: minutesAgo(60 * 28), affected: ["Email"],
    updates: [
      { at: minutesAgo(60 * 30), status: "investigating", text: "Receipts are arriving about 20 minutes late." },
      { at: minutesAgo(60 * 28), status: "resolved", text: "The mail queue has drained." },
    ] },
  { id: "i1", title: "Dashboard unavailable", severity: "critical", status: "resolved", start: minutesAgo(60 * 24 * 6), end: minutesAgo(60 * 24 * 6 - 47), affected: ["Dashboard", "API"] },
];
// #endregion

// #region CronBuilder
export function CronBuilderExample() {
  const [cron, setCron] = useState("*/15 9-17 * * 1-5");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <CronBuilder value={cron} onChange={setCron} label="Report schedule" />
      <span className="tw-sub">{parseCron(cron).ok ? "Valid, ready to save." : "Fix the expression before saving."}</span>
    </div>
  );
}
// #endregion

// #region PipelineGraph
export function PipelineGraphExample() {
  const [picked, setPicked] = useState("e2e");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <PipelineGraph label="Build 1482" steps={STEPS} selected={picked} onStepClick={(s) => setPicked(s.id)} />
      <span className="tw-sub">Selected step: {STEPS.find((s) => s.id === picked)?.name}</span>
    </div>
  );
}
// #endregion

// #region UptimeBar
export function UptimeBarExample() {
  return <UptimeBar label="api.example.ie, last 60 days" days={UPTIME} />;
}
// #endregion

// #region SloBurnDown
export function SloBurnDownExample() {
  return <SloBurnDown label="Checkout availability" target={99.9} windowDays={30} days={SLO_DAYS} />;
}
// #endregion

// #region IncidentTimeline
export function IncidentTimelineExample() {
  return <IncidentTimeline incidents={INCIDENTS} />;
}
// #endregion
