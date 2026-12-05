# Timeline

Events in order, joined by a line. For run logs and history.

**Use something else:** Feed for a short list of recent activity without the connecting line.

## Example

```tsx
import { Timeline } from "@psbailey/tidewater";

export function TimelineExample() {
  return (
    <Timeline items={[
      { id: "1", title: "Fetched 214 invoices", detail: "Stripe · GET /v1/invoices", time: "09:40:02", tone: "ok", icon: "check" },
      { id: "2", title: "Matched 212 payouts", detail: "2 left for review", time: "09:40:04", tone: "ok", icon: "check" },
      { id: "3", title: "Pull refunds failed", detail: "Stripe returned 502 after 3 tries", time: "09:40:40", tone: "bad", icon: "x" },
      { id: "4", title: "Retry scheduled", detail: "Next try 09:45", time: "09:40:41", tone: "accent", icon: "clock" },
    ]} />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `TimelineItem[]` | – | { id, title, detail?, time?, tone?, icon?, children? }[] |
