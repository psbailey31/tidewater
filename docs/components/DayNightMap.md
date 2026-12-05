# DayNightMap

WorldMap with the night side of the earth shaded, live or for any date.

**Use it for:** Follow-the-sun support, global teams, showing which regions are awake. night={true} follows the clock; pass a date to show another moment.

## Example

```tsx
import { useState } from "react";
import { Segmented, WorldMap, cityMarkers } from "@psbailey/tidewater";

import cities from "@psbailey/tidewater/maps/cities";

export function DayNightMapExample() {
  const [when, setWhen] = useState<"now" | "solstice">("now");
  const zones = cityMarkers(cities, ["Dublin", "New York City", "Tokyo", "Sydney", "São Paulo"]).markers;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Segmented label="Time" value={when} onChange={setWhen} items={[{ id: "now", label: "Now" }, { id: "solstice", label: "21 June, 12:00 UTC" }]} />
      {/* night={true} follows the clock and updates each minute. */}
      <WorldMap night={when === "now" ? true : Date.UTC(2026, 5, 21, 12)} markers={zones} title="Day and night" />
    </div>
  );
}
```

## Hook

```ts
<WorldMap night />            live, updated each minute
<WorldMap night={date} />     a fixed moment
nightPolygon(date) → the night area as { lat, lon }[] for your own maps
```
