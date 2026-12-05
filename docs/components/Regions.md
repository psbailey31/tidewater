# Regions

States, provinces and counties for common countries.

**Use it for:** The second field of an address after the country. Included: US, CA, AU, IE (26 counties), GB (nations), DE, NZ and IN.

## Example

```tsx
import { useState, useMemo } from "react";
import { Combobox, Field, REGIONS, Select, countryName, regionOptions } from "@psbailey/tidewater";

export function RegionsExample() {
  const [country, setCountry] = useState("IE");
  const [region, setRegion] = useState<string | null>(null);
  const options = useMemo(() => regionOptions(country), [country]);
  return (
    <div className="row" style={{ alignItems: "flex-end" }}>
      <Field label="Country">
        {(id) => (
          <Select id={id} value={country} onChange={(e) => { setCountry(e.target.value); setRegion(null); }}>
            {Object.keys(REGIONS).map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
          </Select>
        )}
      </Field>
      <div style={{ minWidth: 240 }}>
        <Field label={country === "IE" ? "County" : country === "US" ? "State" : "Region"}>
          {() => <Combobox label="Region" options={options} value={region} onChange={setRegion} />}
        </Field>
      </div>
    </div>
  );
}
```

## Hook

```ts
regionOptions(country) → Option[] (empty when the country is not included)
REGIONS → { US: [{ code: "AL", name: "Alabama" }, …], … }
```
