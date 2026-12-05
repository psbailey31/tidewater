# Distances

Distance, heading and route length between latitudes and longitudes. Pure maths, no map needed.

**Use it for:** Nearest office, travel estimates, sorting by distance.

## Example

```tsx
import { useState } from "react";
import { DescriptionList, Segmented, bearing, distanceKm, formatDistance } from "@psbailey/tidewater";
import type { LatLon } from "@psbailey/tidewater";

const DUBLIN = { lat: 53.35, lon: -6.26 };
const NEW_YORK = { lat: 40.71, lon: -74.01 };
const SINGAPORE = { lat: 1.35, lon: 103.82 };
const SAO_PAULO = { lat: -23.55, lon: -46.63 };
const FRANKFURT = { lat: 50.11, lon: 8.68 };

export function DistancesExample() {
  const [unit, setUnit] = useState<"km" | "mi">("km");
  const pairs: [string, LatLon, string, LatLon][] = [
    ["Dublin", DUBLIN, "New York", NEW_YORK], ["Dublin", DUBLIN, "Singapore", SINGAPORE], ["Frankfurt", FRANKFURT, "São Paulo", SAO_PAULO],
  ];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Segmented label="Unit" value={unit} onChange={setUnit} items={[{ id: "km", label: "Kilometres" }, { id: "mi", label: "Miles" }]} />
      <DescriptionList items={pairs.map(([an, a, bn, b]) => ({
        label: `${an} → ${bn}`,
        value: `${formatDistance(distanceKm(a, b), { unit })}, heading ${Math.round(bearing(a, b))}°`,
      }))} />
    </div>
  );
}
```

## Hook

```ts
distanceKm(a, b)      great-circle distance
formatDistance(km, { unit?, locale? })  "464 km" or "288 mi"
bearing(a, b)         0–360°, 0 = north
greatCircle(a, b, n)  points along the path
midpoint(a, b)
routeKm([a, b, c])    total length
```
