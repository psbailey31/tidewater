import { useMemo, useState } from "react";
import { Combobox, DescriptionList, Segmented, WorldClock, WorldMap, cityById, cityMarkers, cityOptions, findCity, formatDistance, nearestCity, searchCities } from "../../lib";
import type { City } from "../../lib";

// #region setup
import cities from "../../maps/cities";
// #endregion

// #region CityLookup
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
// #endregion

// #region WorldClock
export function WorldClockExample() {
  const [view, setView] = useState<"list" | "timeline">("timeline");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 560 }}>
      <Segmented label="View" value={view} onChange={setView} items={[{ id: "timeline", label: "Meeting planner" }, { id: "list", label: "List" }]} />
      <WorldClock timeline={view === "timeline"} zones={[
        { label: "Dublin", timeZone: "Europe/Dublin", lat: 53.35, lon: -6.26 },
        { label: "New York", timeZone: "America/New_York", lat: 40.71, lon: -74.01 },
        { label: "Bengaluru", timeZone: "Asia/Kolkata", lat: 12.97, lon: 77.59 },
        { label: "Sydney", timeZone: "Australia/Sydney", lat: -33.87, lon: 151.21 },
      ]} />
    </div>
  );
}
// #endregion

// #region DayNightMap
export function DayNightMapExample() {
  const [when, setWhen] = useState<"now" | "solstice">("now");
  const zones = cityMarkers(cities, ["Dublin", "New York City", "Tokyo", "Sydney", "São Paulo"]).markers;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Segmented label="Time" value={when} onChange={setWhen} items={[{ id: "now", label: "Now" }, { id: "solstice", label: "21 June, 12:00 UTC" }]} />
      {/* night={true} follows the clock and updates each minute. */}
      <WorldMap night={when === "now" ? true : Date.UTC(2026, 5, 21, 12)} markers={zones} title="Day and night" />
    </div>
  );
}
// #endregion
