# WorldClock

Local time in several places, with the UTC offset, the day compared to yours, day or night, and working hours. timeline adds a 24-hour strip per place for finding a meeting time.

**Use it for:** Distributed teams, support rotas, scheduling across offices. Give a zone a lat and lon to work out day and night from the sun.

## Example

```tsx
import { useState } from "react";
import { Segmented, WorldClock } from "@psbailey/tidewater";

export function WorldClockExample() {
  const [view, setView] = useState<"list" | "timeline">("timeline");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 560 }}>
      <Segmented label="View" value={view} onChange={setView} items={[{ id: "timeline", label: "Meeting planner" }, { id: "list", label: "List" }]} />
      <WorldClock timeline={view === "timeline"} zones={[
        { label: "Dublin", timeZone: "Europe/Dublin", lat: 53.35, lon: -6.26 },
        { label: "New York", timeZone: "America/New_York", lat: 40.71, lon: -74.01 },
        { label: "Bengaluru", timeZone: "Asia/Kolkata", lat: 12.97, lon: 77.59 },
        { label: "Sydney", timeZone: "Australia/Sydney", lat: -33.87, lon: 151.21 },
      ]} />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `zones` (required) | `ClockZone[]` | – | { timeZone, label?, name?, lat?, lon? }[]. City objects from findCity work as-is. |
| `hour12` | `boolean` | – |  |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `now` | `number \| Date` | – | Freezes the clock, for reports and tests. |
| `reference` | `string` | – | Time zone that Today and Tomorrow, and the timeline, are relative to. Default: the first zone. |
| `seconds` | `boolean` | `false` |  |
| `timeline` | `boolean` | `false` | Adds the 24-hour strip. |
| `title` | `string` | `World clock` | Heading text. |
| `workHours` | `[number, number] \| null` | `[9, 17]` | [start, end) in local hours on weekdays, default [9, 17]. null hides them. |

## Hook

```ts
zoneOffset("Asia/Kolkata") → 330 (minutes ahead of UTC, daylight saving included)
isDaylight(lat, lon, date?) and sunAltitude(lat, lon, date?)
subsolarPoint(date?) → { lat, lon } where the sun is overhead
```

## Keyboard and accessibility

- Day and night are shown with a sun or moon icon and text, not colour alone.
- Times are <time> elements with a machine-readable value.
