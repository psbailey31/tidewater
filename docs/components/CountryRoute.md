# CountryRoute

Stops and straight legs on one country, with the total distance.

**Use it for:** Delivery runs, site visits, field work. straight: true draws a direct line, which is what people expect over short distances.

## Example

```tsx
import { CountryMap, formatDistance, routeKm } from "@psbailey/tidewater";
import type { MapLine, LatLon } from "@psbailey/tidewater";

import ie from "@psbailey/tidewater/maps/IE";

export function CountryRouteExample() {
  const stops: (LatLon & { label: string })[] = [
    { lat: 53.35, lon: -6.26, label: "Dublin" }, { lat: 53.27, lon: -9.05, label: "Galway" },
    { lat: 52.66, lon: -8.63, label: "Limerick" }, { lat: 51.9, lon: -8.47, label: "Cork" },
  ];
  const lines: MapLine[] = stops.slice(1).map((s, i) => ({ from: stops[i], to: s, label: `${stops[i].label} → ${s.label}`, showDistance: true, straight: true }));
  return (
    <div className="row" style={{ alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
      <div style={{ width: 300 }}>
        <CountryMap shape={ie} lines={lines} markers={stops} zoomable maxHeight={380} />
      </div>
      <span className="tw-sub">Total {formatDistance(routeKm(stops))} as the crow flies.</span>
    </div>
  );
}
```
