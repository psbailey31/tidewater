import { useState } from "react";
import { CountryMap, DescriptionList, Segmented, WorldMap, bearing, distanceKm, formatDistance, routeKm } from "../../lib";
import type { LatLon, MapLine, MapMarker } from "../../lib";

// #region setup
const DUBLIN = { lat: 53.35, lon: -6.26 };
const NEW_YORK = { lat: 40.71, lon: -74.01 };
const SINGAPORE = { lat: 1.35, lon: 103.82 };
const SAO_PAULO = { lat: -23.55, lon: -46.63 };
const FRANKFURT = { lat: 50.11, lon: 8.68 };
// #endregion

// #region MapRoutes
import world from "../../maps/world";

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
// #endregion

// #region MapBubbles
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
// #endregion

// #region CountryRoute
import ie from "../../maps/IE";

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
// #endregion

// #region Distances
export function DistancesExample() {
  const [unit, setUnit] = useState<"km" | "mi">("km");
  const pairs: [string, LatLon, string, LatLon][] = [
    ["Dublin", DUBLIN, "New York", NEW_YORK], ["Dublin", DUBLIN, "Singapore", SINGAPORE], ["Frankfurt", FRANKFURT, "São Paulo", SAO_PAULO],
  ];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Segmented label="Unit" value={unit} onChange={setUnit} items={[{ id: "km", label: "Kilometres" }, { id: "mi", label: "Miles" }]} />
      <DescriptionList items={pairs.map(([an, a, bn, b]) => ({
        label: `${an} → ${bn}`,
        value: `${formatDistance(distanceKm(a, b), { unit })}, heading ${Math.round(bearing(a, b))}°`,
      }))} />
    </div>
  );
}
// #endregion
