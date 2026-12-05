# Gantt

Tasks as bars on a timeline, with dependency arrows and a line for today.

**Use it for:** Project plans and release schedules. Drag a bar to move it and drag either end to change its length. Pass onChange to allow edits; without it the chart is read-only. Choose day, week or month scale with the control above the chart. Dependencies are drawn from the end of one task to the start of the next.

**Use something else:** EventCalendar for single events. Timeline for something that already happened.

## Example

```tsx
import { useState } from "react";
import { Card, Gantt } from "@psbailey/tidewater";
import type { GanttTask } from "@psbailey/tidewater";

type Card = { id: string; title: string; owner: string; tag: "bug" | "feature" | "chore" };
const TAG_TONE = { bug: "bad", feature: "accent", chore: "neutral" } as const;
const day = (offset: number, hour = 0, minute = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, hour, minute);
};

export function GanttExample() {
  const [tasks, setTasks] = useState<GanttTask[]>([
    { id: "design", name: "Design", start: day(-6), end: day(2), progress: 100, tone: "ok" },
    { id: "build", name: "Build the API", start: day(3), end: day(16), progress: 40, deps: ["design"] },
    { id: "ui", name: "Build the screens", start: day(5), end: day(19), progress: 20, deps: ["design"] },
    { id: "test", name: "Test and fix", start: day(20), end: day(27), deps: ["build", "ui"], tone: "warn" },
    { id: "launch", name: "Launch", start: day(28), end: day(29), deps: ["test"], tone: "neutral" },
  ]);
  return <Gantt label="Project plan" tasks={tasks} onChange={setTasks} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tasks` (required) | `GanttTask[]` | – | Tasks with start and end dates (the end day is included), progress, deps and tone. |
| `defaultZoom` | `"month" \| "week" \| "day"` | `week` |  |
| `label` | `string` | `Timeline` | Accessible name of the chart. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `onChange` | `((tasks: GanttTask[]) => void)` | – | Called with the full list after a move or resize. |
| `onTaskClick` | `((task: GanttTask) => void)` | – | Called when a bar is clicked or Enter is pressed on it. |
| `onZoomChange` | `((zoom: "month" \| "week" \| "day") => void)` | – |  |
| `zoom` | `"month" \| "week" \| "day"` | – | “day”, “week” or “month”. |

## Keyboard and accessibility

- Each bar is a button named with the task, its dates, its progress and what it depends on. With onChange set, the left and right arrows move a focused bar by a day, and Shift with the arrows lengthens or shortens it.
- The task names and dates in the left column are plain text, so the plan can be read without the bars.
