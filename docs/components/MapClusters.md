# MapClusters

Nearby markers merge into numbered circles that split apart as the map zooms in.

**Use it for:** Dozens or hundreds of places on one map: offices, stores, devices. Add cluster to WorldMap, CountryMap or RegionMap. A cluster's size is measured on screen, so zooming in separates places that were merged. With zoomable, clicking a cluster zooms to it; onClusterSelect gives you its markers, for a list or a side panel.

**Use something else:** Bubbles sized by value (MapBubbles) when the amounts matter more than the count of places.

## Example

```tsx
import { useState } from "react";
import { WorldMap, cityMarkers } from "@psbailey/tidewater";

import cities from "@psbailey/tidewater/maps/cities";

export function MapClustersExample() {
  // 30 places: zoomed out they merge into numbered circles; zoom in (buttons, Ctrl/⌘ + wheel, double-click) and they split.
  const names = ["Dublin", "Cork", "Galway", "Limerick", "Belfast", "London", "Manchester", "Birmingham", "Paris", "Lyon", "Berlin", "Munich", "Hamburg", "Madrid", "Barcelona", "Rome", "Milan",
    "Amsterdam", "Brussels", "Vienna", "Zurich", "Lisbon", "Oslo", "Stockholm", "Helsinki", "Warsaw", "Prague", "New York", "Boston", "Chicago"];
  const { markers } = cityMarkers(cities, names);
  const [picked, setPicked] = useState("");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <WorldMap markers={markers} cluster zoomable title="Offices" onClusterSelect={(m) => setPicked(`${m.length} offices: ${m.map((x) => x.label).join(", ")}`)} />
      <span className="tw-sub" aria-live="polite">{picked || "Click a numbered circle to zoom to it."}</span>
    </div>
  );
}
```

## Hook

```ts
cluster: true (4 marker widths) or a number
onClusterSelect(markers)
clusterMarkers(items, project, radius): the grouping on its own
```

## Keyboard and accessibility

- Hovering a cluster names the first few places in the map's caption. Every marker stays in the hidden table, clustered or not.
- Clusters are not reachable by keyboard on their own: give keyboard users the same list through onClusterSelect or a separate table.
