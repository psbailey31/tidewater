# WorldMap

A world map, dotted or filled with country outlines. Colour countries by value, by named group or by exact colour, mark places, let people pick a country.

**Use it for:** Where users, runs or sales come from. groups colours named sets (Customers, Trials) and adds a legend; colors sets any country's colour; values shades by amount. They combine: colors wins, then groups, then values. Use a table next to it when exact numbers matter.

## Example

```tsx
import { useState } from "react";
import { Segmented, WorldMap, countryName } from "@psbailey/tidewater";

import world from "@psbailey/tidewater/maps/world";

export function WorldMapExample() {
  const [variant, setVariant] = useState<"dots" | "filled">("dots");
  const [mode, setMode] = useState<"values" | "groups">("groups");
  const [picked, setPicked] = useState<string | null>(null);
  const runs = { IE: 4210, GB: 2380, US: 9120, DE: 1730, FR: 1240, NL: 860, ES: 610, IN: 1450, BR: 520, AU: 690, JP: 410, CA: 980, SG: 300, ZA: 150, NZ: 90, PL: 330 };
  const groups = [
    { label: "Customers", countries: ["IE", "GB", "US", "DE", "NL", "CA", "AU"] },
    { label: "Trials", countries: ["FR", "ES", "IN", "JP", "BR"] },
    { label: "Churned", countries: ["ZA", "MX"], color: "var(--bad)" },
  ];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="row">
        <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "dots", label: "Dots" }, { id: "filled", label: "Filled" }]} />
        <Segmented label="Colour by" value={mode} onChange={setMode} items={[{ id: "groups", label: "Groups" }, { id: "values", label: "Values" }]} />
      </div>
      <WorldMap variant={variant} shapes={world} selected={picked} onSelect={setPicked}
        groups={mode === "groups" ? groups : undefined} values={mode === "values" ? runs : undefined}
        colors={mode === "groups" ? { CN: "var(--warn)" } : undefined}
        format={(v) => `${v.toLocaleString()} runs`} title="Customers by country"
        markers={[{ lat: 53.35, lon: -6.26, label: "Dublin office" }, { lat: 37.77, lon: -122.42, label: "San Francisco office", tone: "ok" }]} />
      <span className="tw-sub">{picked ? `Picked ${countryName(picked)}` : "Click a country, or focus the map and use the arrow keys."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `cluster` | `number \| boolean` | – | Merge nearby markers into numbered circles that split as people zoom in. Clicking one zooms to it (when `zoomable`). |
| `colors` | `Record<string, string>` | – | Record of country code to any CSS colour. |
| `distanceUnit` | `"km" \| "mi"` | – | Distance labels in kilometres (default) or miles. |
| `format` | `((v: number) => string)` | `(v: number) => v.toLocaleString()` |  |
| `groups` | `MapGroup[]` | – | { label, countries, color? }[]. Colours default to --chart-1 … --chart-5. |
| `legend` | `boolean \| "numbers"` | `true` | Show the colour key. `"numbers"` writes the value range of each shade instead of "Less … More". |
| `lines` | `MapLine[]` | `[]` | Routes between two points, drawn along the shortest path over the globe, with optional distance labels. |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `markers` | `MapMarker[]` | `[]` | { lat, lon, label, tone?, value?, detail? }[]. With value they become sized bubbles. |
| `night` | `number \| boolean \| Date` | – | Shades the half of the world where it is night: true for now (kept up to date), or a date. |
| `onClusterSelect` | `((members: MapMarker[]) => void)` | – | Called with the markers inside a clicked cluster. |
| `onMarkerSelect` | `((m: MapMarker) => void)` | – |  |
| `onSelect` | `((code: string) => void)` | – | Called with the country code when a country is clicked or Enter is pressed. |
| `selected` | `string \| null` | – | Id of the selected entry. |
| `shapes` | `WorldShapes` | – | For filled: import world from "@psbailey/tidewater/maps/world" (100 KB, loaded only by apps that import it). |
| `title` | `string` | `World map` | Heading text. |
| `values` | `Record<string, number>` | – | Number per country code: { IE: 120, US: 940 }. |
| `variant` | `"filled" \| "dots"` | `dots` | dots (default, built in) or filled (real outlines; pass shapes). |
| `zoomable` | `boolean` | `false` | Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. |

## Hook

```ts
mapPoint(lat, lon) → { x, y } in the map's SVG coordinates, for drawing your own overlay.
```

## Keyboard and accessibility

- Focus the map and use the arrow keys to step through the countries with values, largest first. Enter picks.
- A hidden table lists every value for screen readers.
