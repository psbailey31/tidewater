# PlaceSearch

A search box for places, filled from the cities data set.

**Use it for:** "Add a location" on a map or form. Matches names and other spellings (München finds Munich), largest places first. Type "Cork, IE" or pass country to narrow it. onSelect gives the whole city: latitude, longitude, region and time zone.

**Use something else:** Combobox with cityOptions when the list is short and you want a plain select.

## Example

```tsx
import { useState } from "react";
import { PlaceSearch, WorldMap } from "@psbailey/tidewater";
import type { MapMarker } from "@psbailey/tidewater";

import cities from "@psbailey/tidewater/maps/cities";

export function PlaceSearchExample() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <PlaceSearch data={cities} clearOnSelect minPopulation={20000}
        onSelect={(c) => setMarkers((m) => (m.some((x) => x.label === c.name) ? m : [...m, { lat: c.lat, lon: c.lon, label: c.name, detail: c.region }]))} />
      <WorldMap markers={markers} title="Places you added" />
      <span className="tw-sub">{markers.length ? markers.map((m) => m.label).join(", ") : "Search for a city to pin it."}</span>
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` (required) | `CityData` | – | `import cities from "@psbailey/tidewater/maps/cities"`. |
| `onSelect` (required) | `(city: City) => void` | – | Called with the chosen id. |
| `clearOnSelect` | `boolean` | `false` | Empty the box after a pick, for "add a place" boxes. |
| `country` | `string` | – | Only places in this country (ISO code). Typing "Cork, IE" also works. |
| `label` | `string` | `Search for a place` | Accessible name of the box. |
| `limit` | `number` | `8` |  |
| `locale` | `string` | – | BCP 47 tag, for example en-IE. Defaults to the browser's. |
| `minPopulation` | `number` | `0` |  |
| `placeholder` | `string` | `Search for a place` | Text shown while empty. |

## Keyboard and accessibility

- A combobox with a listbox: arrows move, Enter picks, Esc closes. The number of results is announced.
- Needs the cities file: import cities from "@psbailey/tidewater/maps/cities".
