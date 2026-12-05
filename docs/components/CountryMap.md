# CountryMap

One country on its own, filled or dotted, with markers by latitude and longitude.

**Use it for:** Store finders, regional offices, delivery areas. Each country is its own file, so an app downloads only the ones it imports.

## Example

```tsx
import { useState } from "react";
import { CountryMap, Segmented } from "@psbailey/tidewater";

import ie from "@psbailey/tidewater/maps/IE";
import us from "@psbailey/tidewater/maps/US";

export function CountryMapExample() {
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const offices = [
    { lat: 53.35, lon: -6.26, label: "Dublin" }, { lat: 51.9, lon: -8.47, label: "Cork" },
    { lat: 53.27, lon: -9.05, label: "Galway", tone: "ok" as const }, { lat: 52.66, lon: -8.63, label: "Limerick", tone: "warn" as const },
  ];
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} />
      <div className="row" style={{ alignItems: "flex-start", gap: 28 }}>
        <div style={{ width: 220 }}><CountryMap shape={ie} variant={variant} markers={offices} maxHeight={300} /></div>
        <div style={{ width: 420 }}><CountryMap shape={us} variant={variant} color="var(--chart-2)" maxHeight={300}
          markers={[{ lat: 40.71, lon: -74.0, label: "New York" }, { lat: 37.77, lon: -122.42, label: "San Francisco" }]} /></div>
      </div>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` (required) | `CountryShape` | – | From @psbailey/tidewater/maps/<CODE>. Natural Earth 1:50m; far-off territories such as French Guiana and Hawaii are left out. |
| `cluster` | `number \| boolean` | – | Merge nearby markers into numbered circles that split as people zoom in. |
| `color` | `string` | – | Fill or dot colour. |
| `distanceUnit` | `"km" \| "mi"` | – |  |
| `dotCount` | `number` | `60` | Dots across the long side. |
| `lines` | `MapLine[]` | `[]` | Routes between points, with optional distance labels. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `markers` | `MapMarker[]` | `[]` | Pins, or sized bubbles when given a `value`. |
| `maxHeight` | `number` | `420` | Tallest the map may be; the width follows the country's shape. |
| `onClusterSelect` | `((members: MapMarker[]) => void)` | – |  |
| `onMarkerSelect` | `((m: MapMarker) => void)` | – |  |
| `title` | `string` | – | Accessible name. Defaults to the country's name. |
| `variant` | `"filled" \| "dots"` | `filled` | filled or dots. Dots are worked out in the browser from the outline. |
| `zoomable` | `boolean` | `false` | Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. |

## Hook

```ts
import ie from "@psbailey/tidewater/maps/IE"  // any ISO alpha-2 code
projectPoint(shape, lat, lon) → { x, y } in the shape's SVG units, for your own overlays.
```

## Keyboard and accessibility

- The map is an image named after the country. Markers are listed for screen readers.
