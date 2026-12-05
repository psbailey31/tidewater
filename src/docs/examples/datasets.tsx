import { useEffect, useMemo, useState } from "react";
import {
  RegionMap, Spinner, Icon, hasRegions, loadRegionShape, loadWorldShapes, CountryMap, Segmented, Combobox, EmptyState, Field, Flag, Illustration, MultiSelect, Select, Button, WorldMap, countryName, countryOptions, currencyOptions,
  illustrationNames, languageOptions, localTimeZone, monthOptions, regionOptions, timeZoneOptions, weekdayOptions, REGIONS,
} from "../../lib";
import type { RegionShape, WorldShapes } from "../../lib";

// #region Countries
export function CountriesExample() {
  const options = useMemo(() => countryOptions(), []);
  const [country, setCountry] = useState<string | null>("IE");
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <Field label="Country">{() => <Combobox label="Country" options={options} value={country} onChange={setCountry} />}</Field>
      {country && <span className="row"><Flag code={country} size={20} /> {countryName(country)} · {countryName(country, "ga")} · {countryName(country, "ja")}</span>}
    </div>
  );
}
// #endregion

// #region Regions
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
// #endregion

// #region TimeZones
export function TimeZonesExample() {
  const options = useMemo(() => timeZoneOptions({ sort: "offset" }), []);
  const [zone, setZone] = useState<string | null>(localTimeZone());
  return (
    <div style={{ maxWidth: 380 }}>
      <Field label="Time zone" hint={`${options.length} zones from the browser, sorted west to east`}>
        {() => <Combobox label="Time zone" options={options} value={zone} onChange={setZone} />}
      </Field>
    </div>
  );
}
// #endregion

// #region Currencies
export function CurrenciesExample() {
  const options = useMemo(() => currencyOptions(), []);
  const [cur, setCur] = useState<string | null>("EUR");
  return <div style={{ maxWidth: 320 }}><Field label="Currency">{() => <Combobox label="Currency" options={options} value={cur} onChange={setCur} />}</Field></div>;
}
// #endregion

// #region Languages
export function LanguagesExample() {
  const options = useMemo(() => languageOptions(), []);
  const [langs, setLangs] = useState<string[]>(["en", "ga"]);
  return <div style={{ maxWidth: 380 }}><Field label="Languages">{() => <MultiSelect label="Languages" options={options} value={langs} onChange={setLangs} />}</Field></div>;
}
// #endregion

// #region MonthsAndWeekdays
export function MonthsAndWeekdaysExample() {
  return (
    <div className="row">
      <Field label="Fiscal year starts">{(id) => <Select id={id} defaultValue="1">{monthOptions().map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</Select>}</Field>
      <Field label="Digest day">{(id) => <Select id={id} defaultValue="1">{weekdayOptions().map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</Select>}</Field>
      <Field label="Mí (Irish)">{(id) => <Select id={id}>{monthOptions("ga").map((m) => <option key={m.value}>{m.label}</option>)}</Select>}</Field>
    </div>
  );
}
// #endregion

// #region WorldMap
import world from "../../maps/world";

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
// #endregion

// #region CountryMap
import ie from "../../maps/IE";
import us from "../../maps/US";

export function CountryMapExample() {
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const offices = [
    { lat: 53.35, lon: -6.26, label: "Dublin" }, { lat: 51.9, lon: -8.47, label: "Cork" },
    { lat: 53.27, lon: -9.05, label: "Galway", tone: "ok" as const }, { lat: 52.66, lon: -8.63, label: "Limerick", tone: "warn" as const },
  ];
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} />
      <div className="row" style={{ alignItems: "flex-start", gap: 28 }}>
        <div style={{ width: 220 }}><CountryMap shape={ie} variant={variant} markers={offices} maxHeight={300} /></div>
        <div style={{ width: 420 }}><CountryMap shape={us} variant={variant} color="var(--chart-2)" maxHeight={300}
          markers={[{ lat: 40.71, lon: -74.0, label: "New York" }, { lat: 37.77, lon: -122.42, label: "San Francisco" }]} /></div>
      </div>
    </div>
  );
}
// #endregion

// #region Illustration
export function IllustrationExample() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="row" style={{ gap: 18 }}>
        {illustrationNames.map((n) => <figure key={n} style={{ margin: 0, display: "grid", justifyItems: "center", gap: 4 }}><Illustration name={n} size={72} /><figcaption className="tw-sub">{n}</figcaption></figure>)}
      </div>
      <EmptyState icon={<Illustration name="search" />} title="No runs match" hint="Try a wider date range or clear the filters." action={<Button size="sm">Clear filters</Button>} />
    </div>
  );
}
// #endregion

// #region RegionMap
import ieRegions from "../../maps/regions/IE";
import usRegions from "../../maps/regions/US";

export function RegionMapExample() {
  const [variant, setVariant] = useState<"filled" | "dots">("filled");
  const [county, setCounty] = useState<string | null>(null);
  // Region codes match regionOptions("IE"): D = Dublin, CO = Cork, G = Galway…
  const stores = { D: 42, CO: 18, G: 11, LK: 7, WD: 5, KY: 4, MO: 3, DL: 2, SO: 2, WX: 6, KE: 9, MH: 8, WW: 5, LH: 4 };
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Segmented label="Style" value={variant} onChange={setVariant} items={[{ id: "filled", label: "Filled" }, { id: "dots", label: "Dots" }]} />
      <div className="row" style={{ alignItems: "flex-start", gap: 32 }}>
        <div style={{ width: 280 }}>
          <RegionMap shape={ieRegions} variant={variant} values={stores} selected={county} onSelect={setCounty}
            format={(v) => `${v} stores`} title="Stores by county" markers={[{ lat: 53.35, lon: -6.26, label: "Head office" }]} />
        </div>
        <div style={{ width: 460 }}>
          <RegionMap shape={usRegions} variant={variant} title="Sales regions"
            groups={[
              { label: "West", countries: ["CA", "OR", "WA", "NV", "AZ", "UT", "ID", "AK", "HI"] },
              { label: "Central", countries: ["TX", "CO", "IL", "MN", "MO", "OK", "KS", "NE"] },
              { label: "East", countries: ["NY", "NJ", "MA", "PA", "FL", "GA", "NC", "VA", "MD"] },
            ]}
            colors={{ DC: "var(--bad)" }} />
        </div>
      </div>
      <span className="tw-sub">{county ? `Picked ${ieRegions.regions.find(([c]) => c === county)?.[1]}` : "Click a county."}</span>
    </div>
  );
}
// #endregion

// #region MapDrillDown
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
// #endregion
