# MapDrillDown

World → country → regions: click a country to open its regions, loaded only when needed.

**Use it for:** Use WorldMap's onSelect with loadRegionShape(code). hasRegions(code) tells you whether a country has a regions file.

## Example

```tsx
import { useState, useEffect, useMemo } from "react";
import { Button, Icon, RegionMap, Segmented, Spinner, WorldMap, countryName, hasRegions, loadRegionShape, loadWorldShapes } from "@psbailey/tidewater";
import type { WorldShapes, RegionShape } from "@psbailey/tidewater";

export function MapDrillDownExample() {
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const [country, setCountry] = useState<string | null>(null);
  const [regions, setRegions] = useState<RegionShape | null>(null);
  const [loading, setLoading] = useState(false);
  const [world, setWorld] = useState<WorldShapes | null>(null);
  useEffect(() => { loadWorldShapes().then(setWorld); }, []); // outlines load on demand too
  const open = async (code: string) => {
    if (!hasRegions(code)) return;
    setCountry(code); setLoading(true);
    setRegions(await loadRegionShape(code)); // fetches only this country's file
    setLoading(false);
  };
  // Any numbers keyed by region code; here a stand-in derived from the code.
  const demo = useMemo(() => Object.fromEntries((regions?.regions ?? []).map(([c], i) => [c, ((c.charCodeAt(0) * 7 + i * 13) % 50) + 1])), [regions]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="row">
        {country && <Button size="sm" variant="ghost" icon={<Icon name="arrow-left" />} onClick={() => { setCountry(null); setRegions(null); }}>World</Button>}
        <strong>{country ? countryName(country) : "World"}</strong>
        <span style={{ marginLeft: "auto" }}><Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} /></span>
      </div>
      {!country && <WorldMap variant={world ? variant : "dots"} shapes={world ?? undefined} onSelect={open} values={{ IE: 30, GB: 40, US: 90, FR: 25, DE: 35, IN: 50, BR: 20, AU: 15, CA: 22, JP: 18 }} title="Pick a country to see its regions" />}
      {country && loading && <Spinner label="Loading regions" />}
      {country && regions && <div style={{ maxWidth: 560 }}><RegionMap shape={regions} variant={variant} values={demo} format={(v) => `${v} runs`} /></div>}
    </div>
  );
}
```

## Hook

```ts
loadRegionShape(code) → Promise<RegionShape | null>
loadCountryShape(code) → Promise<CountryShape | null>
loadWorldShapes() → Promise<WorldShapes>
hasRegions(code), regionShapeCodes, countryShapeCodes
```
