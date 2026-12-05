# CityLookup

Place names instead of latitude and longitude: about 7,300 cities and towns with region, population and time zone.

**Use it for:** Markers from a list of office or customer cities, city pickers, the nearest large city to a point. Import the data from @psbailey/tidewater/maps/cities (about 390 KB, 190 KB compressed), only where you need it.

## Example

```tsx
import { useState, useMemo } from "react";
import { Combobox, DescriptionList, WorldMap, cityById, cityMarkers, cityOptions, findCity, formatDistance, nearestCity, searchCities } from "@psbailey/tidewater";
import type { City } from "@psbailey/tidewater";

import cities from "@psbailey/tidewater/maps/cities";

export function CityLookupExample() {
  // Names instead of latitude and longitude. Misspelt names come back in `missing`.
  const { markers, missing } = cityMarkers(cities, ["Dublin", "Cork", { city: "München", value: 1730 }, { city: "Paris, FR", tone: "ok" }, "Atlantis"]);
  const [picked, setPicked] = useState<string | null>(null);
  const city = picked ? cityById(cities, picked) : null;
  const options = useMemo(() => cityOptions(cities, { minPopulation: 50000 }), []);
  const near = city ? nearestCity(cities, { lat: city.lat + 0.5, lon: city.lon }, { minPopulation: 100000 }) : null;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <WorldMap markers={markers} title="Offices" />
      {missing.length > 0 && <span className="tw-sub">Not found: {missing.join(", ")}</span>}
      <div style={{ maxWidth: 360 }}><Combobox label="City" options={options} value={picked} onChange={setPicked} placeholder="Search 4,000+ cities" /></div>
      {city && (
        <DescriptionList columns={2} items={[
          { label: "Country", value: city.country },
          { label: "Region", value: city.region || "–" },
          { label: "Time zone", value: city.timeZone },
          { label: "Population", value: city.population ? city.population.toLocaleString() : "Unknown" },
          { label: "Large city 55 km north", value: near ? `${near.city.name} (${formatDistance(near.km)})` : "–" },
          { label: "searchCities(\"gal\", IE)", value: searchCities(cities, "gal", { country: "IE" }).map((c: City) => c.name).join(", ") },
        ]} />
      )}
      <span className="tw-sub">findCity(cities, "Killarney"): {findCity(cities, "Killarney")?.region}, {findCity(cities, "Killarney")?.timeZone}</span>
    </div>
  );
}
```

## Hook

```ts
findCity(cities, "Cork") or findCity(cities, "Paris, FR") → City | null (accents ignored, largest first)
searchCities(cities, "gal", { country?, limit?, minPopulation? }) → City[]
cityMarkers(cities, ["Dublin", { city: "Cork", value: 40 }]) → { markers, missing }
cityOptions(cities, { country?, minPopulation? }) → Option[] for Combobox
nearestCity(cities, { lat, lon }, { minPopulation? }) → { city, km }

City: { name, altNames, country, region, lat, lon, population, timeZone, capital }
```

## Keyboard and accessibility

- cityOptions gives each option the region and country as its description, so places with the same name can be told apart.
