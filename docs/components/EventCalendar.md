# EventCalendar

Events in a month grid or a week with an hour scale.

**Use it for:** Schedules, rotas, bookings, release dates. Events are buttons that call onEventClick. Overlapping events share the width of their hour. All-day and multi-day events sit in a row above the hours in the week view, and across the days of the month. “+N more” in a crowded day opens that week.

**Use something else:** Calendar or DatePicker to choose a date. Timeline for a log of what happened.

## Example

```tsx
import { useState } from "react";
import { Card, EventCalendar } from "@psbailey/tidewater";
import type { CalendarEvent } from "@psbailey/tidewater";

type Card = { id: string; title: string; owner: string; tag: "bug" | "feature" | "chore" };
const TAG_TONE = { bug: "bad", feature: "accent", chore: "neutral" } as const;
const day = (offset: number, hour = 0, minute = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, hour, minute);
};

export function EventCalendarExample() {
  const events: CalendarEvent[] = [
    { id: "e1", title: "Sprint planning", start: day(0, 10), end: day(0, 11, 30) },
    { id: "e2", title: "Design review", start: day(0, 10, 30), end: day(0, 11, 15), tone: "warn" },
    { id: "e3", title: "Release 2.4", start: day(2, 15), end: day(2, 16), tone: "ok" },
    { id: "e4", title: "Offsite", start: day(3), end: day(5), allDay: true, tone: "neutral" },
    { id: "e5", title: "Incident review", start: day(-2, 9), end: day(-2, 10), tone: "bad" },
    { id: "e6", title: "1:1 with Aoife", start: day(1, 14), end: day(1, 14, 30) },
    { id: "e7", title: "Standup", start: day(1, 9), end: day(1, 9, 15) },
    { id: "e8", title: "Retro", start: day(1, 16), end: day(1, 17) },
    { id: "e9", title: "Planning prep", start: day(1, 11), end: day(1, 12) },
  ];
  const [picked, setPicked] = useState<string>("Nothing chosen yet.");
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <EventCalendar events={events}
        onEventClick={(e) => setPicked(`Opened “${e.title}”.`)}
        onDayClick={(d) => setPicked(`New event on ${d.toLocaleString("en-IE", { dateStyle: "medium", timeStyle: d.getHours() ? "short" : undefined })}.`)} />
      <p className="tw-sub" role="status">{picked}</p>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `events` (required) | `CalendarEvent[]` | – | The events to show. |
| `date` | `Date` | – | The day being shown. Leave out to let the calendar keep its own. |
| `defaultDate` | `Date` | – |  |
| `defaultView` | `"month" \| "week"` | `month` |  |
| `endHour` | `number` | `20` |  |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `maxPerDay` | `number` | `3` | Events a month cell shows before "+N more". |
| `onDateChange` | `((date: Date) => void)` | – |  |
| `onDayClick` | `((day: Date) => void)` | – | Called with a day, or with an hour in the week view. |
| `onEventClick` | `((event: CalendarEvent) => void)` | – | Called with the event. |
| `onViewChange` | `((view: "month" \| "week") => void)` | – |  |
| `startHour` | `number` | `7` | First and last hour shown in the week view. Events outside it are clipped. |
| `view` | `"month" \| "week"` | – | “month” or “week”. |
| `weekStartsOn` | `0 \| 1` | `1` | 1 = Monday (default), 0 = Sunday. |

## Keyboard and accessibility

- Day numbers are buttons named with the full date. Events are buttons named with their title and time, so they can be reached with Tab and opened with Enter.
- Today is marked with aria-current=“date”. The heading is a live region, so moving to another month is announced.
