# MapDrillBreadcrumbs

A trail for drill-down maps: World, then a country, then a region, with each step a button back up.

**Use it for:** Where a click on a map opens a more detailed map. useMapDrill keeps the path, MapBreadcrumbs shows it. The hook does not load anything: you decide what each step shows.

## Example

```tsx
import { useState, useEffect } from "react";
import { MapBreadcrumbs, RegionMap, WorldMap, countryName, hasRegions, loadRegionShape, useMapDrill } from "@psbailey/tidewater";
import type { RegionShape } from "@psbailey/tidewater";

export function MapDrillBreadcrumbsExample() {
  const drill = useMapDrill({ id: "world", label: "World" });
  const [shape, setShape] = useState<RegionShape | null>(null);
  const code = drill.depth ? drill.current.id : null;
  useEffect(() => {
    let live = true;
    setShape(null);
    if (code) loadRegionShape(code).then((s) => { if (live) setShape(s); });
    return () => { live = false; };
  }, [code]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <MapBreadcrumbs path={drill.path} onNavigate={drill.popTo} />
      {!code && <WorldMap values={{ IE: 30, GB: 40, US: 90, FR: 25, DE: 35 }} onSelect={(c) => { if (hasRegions(c)) drill.push({ id: c, label: countryName(c) }); }} />}
      {code && shape && <div style={{ maxWidth: 520 }}><RegionMap shape={shape} /></div>}
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onNavigate` (required) | `(index: number) => void` | – |  |
| `path` (required) | `DrillStep[]` | – |  |
| `label` | `string` | `Map level` | Accessible name. |

## Hook

```ts
const drill = useMapDrill({ id: "world", label: "World" });
drill.push({ id, label }) · drill.popTo(index) · drill.up() · drill.reset()
drill.path · drill.current · drill.depth
```

## Keyboard and accessibility

- A nav landmark with an ordered list; the current step is marked aria-current="page".
