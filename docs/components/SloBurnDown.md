# SloBurnDown

Error-budget burn-down for a service-level objective, with an even-burn guide and a projection of today's pace.

**Use it for:** SRE reviews and service dashboards. Give it the objective (99.9), the window in days and one {total, bad} entry per elapsed day. The budget is what the target allows to fail over the whole window, based on the average daily traffic so far.

**Use something else:** LineChart for a plain metric. Gauge for a single current value.

## Example

```tsx
import { SloBurnDown } from "@psbailey/tidewater";
import type { UptimeDay, PipelineStep, SloDay, Incident } from "@psbailey/tidewater";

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

export function SloBurnDownExample() {
  return <SloBurnDown label="Checkout availability" target={99.9} windowDays={30} days={SLO_DAYS} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `days` (required) | `SloDay[]` | – | One entry per elapsed day, oldest first, with total and bad counts. |
| `target` (required) | `number` | – | The objective as a percentage, for example 99.9. |
| `height` | `number` | `240` | Chart height in pixels. |
| `label` | `string` | `Error budget` | Title and accessible name. |
| `windowDays` | `number` | `30` | Length of the window in days. |

## Keyboard and accessibility

- A sentence under the chart states what is left, the burn rate and when the budget runs out, and it is a live region.
- The chart is focusable: left and right arrows read each day, Home and End jump to the ends, Escape returns to the summary.
- The badge says On track, Burning fast or Exhausted in words.
