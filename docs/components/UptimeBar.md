# UptimeBar

A row of day segments showing whether a service was up, with the total percentage.

**Use it for:** Status pages and service cards. Use one segment per day for 30 to 90 days, or per hour for a single day. Give each day an uptime percentage for an accurate total; without it, up counts as 100, degraded as 99 and down as 0.

**Use something else:** AreaChart when the exact value over time matters. Sparkline inside a table row.

## Example

```tsx
import { UptimeBar } from "@psbailey/tidewater";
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

export function UptimeBarExample() {
  return <UptimeBar label="api.example.ie, last 60 days" days={UPTIME} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `days` (required) | `UptimeDay[]` | – | One entry per day: date, status, optional uptime percent and note. |
| `decimals` | `number` | `2` | Decimal places in the total. |
| `label` | `string` | `Uptime` | Title and accessible name. |
| `showTotal` | `boolean` | `true` | Show the total percentage and the first and last dates. |

## Keyboard and accessibility

- The bar is one image with a written summary (total, outages, degraded days).
- Days that were not operational are listed in text for screen readers.
- Height carries status too: full is up, shorter is degraded, shortest is an outage, and a dotted outline means no data.
