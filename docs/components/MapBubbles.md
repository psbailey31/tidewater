# MapBubbles

Markers sized by a value, for amounts at places rather than across whole countries.

**Use it for:** Users per city, runs per data centre. Give markers a value; bubble area follows it. Use WorldMap values for country totals instead.

## Example

```tsx
import { useState } from "react";
import { WorldMap } from "@psbailey/tidewater";
import type { MapMarker } from "@psbailey/tidewater";

const DUBLIN = { lat: 53.35, lon: -6.26 };
const NEW_YORK = { lat: 40.71, lon: -74.01 };
const SINGAPORE = { lat: 1.35, lon: 103.82 };
const SAO_PAULO = { lat: -23.55, lon: -46.63 };
const FRANKFURT = { lat: 50.11, lon: 8.68 };

export function MapBubblesExample() {
  const markers: MapMarker[] = [
    { ...DUBLIN, label: "Dublin", value: 4210 }, { ...NEW_YORK, label: "New York", value: 9120 },
    { ...SINGAPORE, label: "Singapore", value: 1450 }, { ...FRANKFURT, label: "Frankfurt", value: 1730 },
    { ...SAO_PAULO, label: "São Paulo", value: 520 }, { lat: -33.87, lon: 151.21, label: "Sydney", value: 690 },
    { lat: 35.68, lon: 139.69, label: "Tokyo", value: 410, detail: "New this month" },
  ];
  const [picked, setPicked] = useState<MapMarker | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <WorldMap markers={markers} format={(v) => `${v.toLocaleString()} runs`} onMarkerSelect={setPicked} title="Runs by city" />
      <span className="tw-sub">{picked ? `Picked ${picked.label}` : "Bubble area follows the value. Click one."}</span>
    </div>
  );
}
```

## Hook

```ts
markers: { lat, lon, label, tone?, value?, detail? }[]
onMarkerSelect(marker) when one is clicked
```
