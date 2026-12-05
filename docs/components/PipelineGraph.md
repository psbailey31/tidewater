# PipelineGraph

The steps of a build or deploy run as boxes joined by arrows, with a status for each.

**Use it for:** CI runs, deploys and data pipelines where steps depend on each other. Columns follow the dependency order, so steps with no dependencies sit in the first column. Pass onStepClick to make the boxes buttons, for example to open a log.

**Use something else:** Gantt when the steps have dates. Stepper when the steps are a simple sequence the user moves through.

## Example

```tsx
import { useState } from "react";
import { PipelineGraph } from "@psbailey/tidewater";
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

export function PipelineGraphExample() {
  const [picked, setPicked] = useState("e2e");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <PipelineGraph label="Build 1482" steps={STEPS} selected={picked} onStepClick={(s) => setPicked(s.id)} />
      <span className="tw-sub">Selected step: {STEPS.find((s) => s.id === picked)?.name}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` (required) | `PipelineStep[]` | – | The steps, each with id, name, status, optional duration in milliseconds and deps (ids of steps that must finish first). |
| `label` | `string` | `Pipeline` | Name of the group, read out with the status counts. |
| `onStepClick` | `((step: PipelineStep) => void)` | – | Makes each step a button. Called with the step. |
| `selected` | `string` | – | Id of the step to mark as selected. |

## Keyboard and accessibility

- Each box is named with its step, status, duration and what it waits for, so the graph can be understood without the arrows.
- Status is shown by shape (tick, cross, ring, dashed ring, dash) as well as colour.
- The spinner on a running step stops with reduced motion.
