# WorldMap

A dot map of the world. Colour countries by value, mark places, let people pick a country.

**Use it for:** Where users, runs or sales come from. Use a table next to it when exact numbers matter.

## Example

```tsx
import { useState } from "react";
import { WorldMap, countryName } from "@psbailey/tidewater";

export function WorldMapExample() {
  const [picked, setPicked] = useState<string | null>(null);
  const runs = { IE: 4210, GB: 2380, US: 9120, DE: 1730, FR: 1240, NL: 860, ES: 610, IN: 1450, BR: 520, AU: 690, JP: 410, CA: 980, SG: 300, ZA: 150, NZ: 90, PL: 330 };
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <WorldMap values={runs} selected={picked} onSelect={setPicked} format={(v) => `${v.toLocaleString()} runs`} title="Runs by country this month"
        markers={[{ lat: 53.35, lon: -6.26, label: "Dublin office" }, { lat: 37.77, lon: -122.42, label: "San Francisco office", tone: "ok" }]} />
      <span className="tw-sub">{picked ? `Picked ${countryName(picked)}` : "Click a country, or focus the map and use the arrow keys."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `format` | `((v: number) => string)` | `(v: number) => v.toLocaleString()` |  |
| `legend` | `boolean` | `true` |  |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `markers` | `MapMarker[]` | `[]` | { lat, lon, label, tone? }[] |
| `onSelect` | `((code: string) => void)` | – | Called with the country code when a country is clicked or Enter is pressed. |
| `selected` | `string \| null` | – | Id of the selected entry. |
| `title` | `string` | `World map` | Heading text. |
| `values` | `Record<string, number>` | – | Number per country code: { IE: 120, US: 940 }. |

## Hook

```ts
mapPoint(lat, lon) → { x, y } in the map's SVG coordinates, for drawing your own overlay.
```

## Keyboard and accessibility

- Focus the map and use the arrow keys to step through the countries with values, largest first. Enter picks.
- A hidden table lists every value for screen readers.
