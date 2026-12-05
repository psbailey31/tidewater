# MapRoutes

Lines between places on any map, drawn along the shortest path over the globe, with distance labels and zoom.

**Use it for:** Routes, replication links, shipments. Pass lines to WorldMap, CountryMap or RegionMap, and zoomable to let people look closer.

## Example

```tsx
import { useState } from "react";
import { Segmented, WorldMap } from "@psbailey/tidewater";
import type { MapMarker, MapLine } from "@psbailey/tidewater";

const DUBLIN = { lat: 53.35, lon: -6.26 };
const NEW_YORK = { lat: 40.71, lon: -74.01 };
const SINGAPORE = { lat: 1.35, lon: 103.82 };
const SAO_PAULO = { lat: -23.55, lon: -46.63 };
const FRANKFURT = { lat: 50.11, lon: 8.68 };

import world from "@psbailey/tidewater/maps/world";

export function MapRoutesExample() {
  const [variant, setVariant] = useState<"dots" | "filled">("filled");
  const lines: MapLine[] = [
    { from: DUBLIN, to: NEW_YORK, label: "Dublin → New York", showDistance: true },
    { from: DUBLIN, to: SINGAPORE, label: "Dublin → Singapore", showDistance: true, weight: 1.6 },
    { from: FRANKFURT, to: SAO_PAULO, label: "Frankfurt → São Paulo", tone: "warn", dashed: true },
  ];
  const markers: MapMarker[] = [
    { ...DUBLIN, label: "Dublin", detail: "Primary region" }, { ...NEW_YORK, label: "New York" },
    { ...SINGAPORE, label: "Singapore" }, { ...FRANKFURT, label: "Frankfurt", tone: "ok" }, { ...SAO_PAULO, label: "São Paulo", tone: "warn" },
  ];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} />
      {/* zoomable: buttons, Ctrl/⌘ + scroll or double-click to zoom, drag to pan. */}
      <WorldMap variant={variant} shapes={world} lines={lines} markers={markers} zoomable title="Replication routes" />
    </div>
  );
}
```

## Hook

```ts
lines: { from, to, label?, tone?, dashed?, straight?, showDistance?, weight? }[]
zoomable: zoom buttons, Ctrl/⌘ + wheel, double-click (Shift to zoom out), drag to pan
distanceUnit: "km" | "mi" (default follows the locale)
```

## Keyboard and accessibility

- Hovering a line shows its label and distance in the map's caption. Lines and distances are also in the hidden table.
- Zoom buttons are labelled. Ctrl or ⌘ with the scroll wheel zooms, so plain scrolling still moves the page.
