# RegionMap

A country split into its states, provinces or counties, filled or dotted, coloured like WorldMap.

**Use it for:** Sales by state, stores by county, coverage by province. Colour by values, by groups (each its own colour, with a legend) or by exact colors; they combine. Region codes match regionOptions(): "CA" for California, "D" for Dublin.

## Example

```tsx
import { useState } from "react";
import { Head, RegionMap, Segmented, regionOptions } from "@psbailey/tidewater";

import ieRegions from "@psbailey/tidewater/maps/regions/IE";
import usRegions from "@psbailey/tidewater/maps/regions/US";

export function RegionMapExample() {
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const [county, setCounty] = useState<string | null>(null);
  // Region codes match regionOptions("IE"): D = Dublin, CO = Cork, G = Galway…
  const stores = { D: 42, CO: 18, G: 11, LK: 7, WD: 5, KY: 4, MO: 3, DL: 2, SO: 2, WX: 6, KE: 9, MH: 8, WW: 5, LH: 4 };
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} />
      <div className="row" style={{ alignItems: "flex-start", gap: 32 }}>
        <div style={{ width: 280 }}>
          <RegionMap shape={ieRegions} variant={variant} values={stores} selected={county} onSelect={setCounty}
            format={(v) => `${v} stores`} title="Stores by county" markers={[{ lat: 53.35, lon: -6.26, label: "Head office" }]} />
        </div>
        <div style={{ width: 460 }}>
          <RegionMap shape={usRegions} variant={variant} title="Sales regions"
            groups={[
              { label: "West", countries: ["CA", "OR", "WA", "NV", "AZ", "UT", "ID", "AK", "HI"] },
              { label: "Central", countries: ["TX", "CO", "IL", "MN", "MO", "OK", "KS", "NE"] },
              { label: "East", countries: ["NY", "NJ", "MA", "PA", "FL", "GA", "NC", "VA", "MD"] },
            ]}
            colors={{ DC: "var(--bad)" }} />
        </div>
      </div>
      <span className="tw-sub">{county ? `Picked ${ieRegions.regions.find(([c]) => c === county)?.[1]}` : "Click a county."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` (required) | `RegionShape` | – | From @psbailey/tidewater/maps/regions/<CODE> or loadRegionShape(). Natural Earth 1:10m admin-1, simplified with shared borders. |
| `cluster` | `number \| boolean` | – | Merge nearby markers into numbered circles that split as people zoom in. |
| `colors` | `Record<string, string>` | – | Exact colour per region code. |
| `distanceUnit` | `"km" \| "mi"` | – |  |
| `dotCount` | `number` | `70` |  |
| `format` | `((v: number) => string)` | `(v: number) => v.toLocaleString()` |  |
| `groups` | `MapGroup[]` | – | { label, countries, color? }[]; countries holds region codes here. |
| `legend` | `boolean \| "numbers"` | `true` | Show the colour key. `"numbers"` writes the value range of each shade. |
| `lines` | `MapLine[]` | `[]` | Routes between points, with optional distance labels. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `markers` | `MapMarker[]` | `[]` | Pins, or sized bubbles when given a `value`. |
| `maxHeight` | `number` | `460` |  |
| `onClusterSelect` | `((members: MapMarker[]) => void)` | – |  |
| `onMarkerSelect` | `((m: MapMarker) => void)` | – |  |
| `onSelect` | `((regionCode: string) => void)` | – | Called with the region code. |
| `selected` | `string \| null` | – | Id of the selected entry. |
| `title` | `string` | – | Heading text. |
| `values` | `Record<string, number>` | – | Number per region code. |
| `variant` | `"filled" \| "dots"` | `filled` | filled or dots. |
| `zoomable` | `boolean` | `false` | Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. |

## Hook

```ts
import ie from "@psbailey/tidewater/maps/regions/IE"   // 240 countries
const shape = await loadRegionShape("IE")              // or on demand
hasRegions("IE") → true
shape.regions → [["CW", "Carlow", path], …]
```

## Keyboard and accessibility

- Focus the map and use the arrow keys to step through regions, largest value first. Enter picks.
- A hidden table lists every region with a value or group.
