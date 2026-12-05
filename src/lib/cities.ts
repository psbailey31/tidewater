/* Place-name lookup for maps and pickers. The data lives in a separate file,
   `@psbailey/tidewater/maps/cities` (Natural Earth, about 7,300 places), so only apps that import it pay for it. */
import type { Option } from "./combobox";
import type { MapMarker } from "./mapkit";
import { distanceKm } from "./geo";

/** The packed place list from `@psbailey/tidewater/maps/cities`. */
export type CityData = { version: 1; timeZones: string[]; rows: string };

export type City = {
  /** English name, such as "Cork" or "Munich". */
  name: string;
  /** Other spellings it can be found by, such as "München". */
  altNames: string[];
  /** ISO 3166-1 alpha-2 country code. */
  country: string;
  /** State, province or county. */
  region: string;
  lat: number; lon: number;
  /** Metro population, 0 when unknown. */
  population: number;
  /** IANA time zone, such as "Europe/Dublin". */
  timeZone: string;
  capital: "country" | "region" | null;
};

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const decoded = new WeakMap<CityData, { list: City[]; keys: string[][] }>();

/** All places, largest first. Decoded once per data object. */
export function decodeCities(data: CityData): City[] {
  return index(data).list;
}
function index(data: CityData) {
  let d = decoded.get(data);
  if (!d) {
    const list = data.rows.split("\n").map((line): City => {
      const [name, alts, country, region, lat, lon, pop, tz, cap] = line.split("|");
      return {
        name, altNames: alts ? alts.split(";") : [], country, region, lat: Number(lat), lon: Number(lon),
        population: parseInt(pop, 36), timeZone: data.timeZones[parseInt(tz, 36)], capital: cap === "2" ? "country" : cap === "1" ? "region" : null,
      };
    });
    d = { list, keys: list.map((c) => [c.name, ...c.altNames].map(fold)) };
    decoded.set(data, d);
  }
  return d;
}

/* "Cork, IE" or "Paris, FR" → name and country. */
function parse(query: string, country?: string) {
  const m = /^(.*?),\s*([A-Za-z]{2})$/.exec(query.trim());
  return m ? { q: fold(m[1]), cc: (country ?? m[2]).toUpperCase() } : { q: fold(query), cc: country?.toUpperCase() };
}

/**
 * The best match for a place name: exact name or other spelling, accents ignored, largest first.
 * Narrow it with a country, as an option or as "Cork, IE". Returns null when nothing matches.
 */
export function findCity(data: CityData, query: string, { country }: { country?: string } = {}): City | null {
  const { q, cc } = parse(query, country);
  if (!q) return null;
  const { list, keys } = index(data);
  for (let i = 0; i < list.length; i++) if ((!cc || list[i].country === cc) && keys[i].includes(q)) return list[i];
  return null;
}

/** Places whose name starts with the query (then contains it), largest first. For search boxes. */
export function searchCities(data: CityData, query: string, { country, limit = 10, minPopulation = 0 }: { country?: string; limit?: number; minPopulation?: number } = {}): City[] {
  const { q, cc } = parse(query, country);
  if (!q) return [];
  const { list, keys } = index(data);
  const starts: City[] = [], contains: City[] = [];
  for (let i = 0; i < list.length && starts.length < limit; i++) {
    const c = list[i];
    if ((cc && c.country !== cc) || c.population < minPopulation) continue;
    if (keys[i].some((k) => k.startsWith(q))) starts.push(c);
    else if (contains.length < limit && keys[i].some((k) => k.includes(q))) contains.push(c);
  }
  return [...starts, ...contains].slice(0, limit);
}

/** The closest place to a point, optionally above a population, with its distance in km. */
export function nearestCity(data: CityData, at: { lat: number; lon: number }, { minPopulation = 0, country }: { minPopulation?: number; country?: string } = {}) {
  let best: City | null = null, bestKm = Infinity;
  for (const c of index(data).list) {
    if (c.population < minPopulation || (country && c.country !== country.toUpperCase())) continue;
    const km = distanceKm(at, c);
    if (km < bestKm) { best = c; bestKm = km; }
  }
  return best ? { city: best, km: bestKm } : null;
}

/** A stable id for a place, used as the option value: "Cork|IE|Cork". */
export const cityId = (c: City) => `${c.name}|${c.country}|${c.region}`;
/** The place for an id from cityId() or cityOptions(). */
export function cityById(data: CityData, id: string): City | null {
  return index(data).list.find((c) => cityId(c) === id) ?? null;
}

/** Options for Combobox or Select, largest first: label "Cork", description "Cork, Ireland". */
export function cityOptions(data: CityData, { country, minPopulation = 0, limit, locale }: { country?: string; minPopulation?: number; limit?: number; locale?: string } = {}): Option[] {
  let names: Intl.DisplayNames | null = null;
  try { names = new Intl.DisplayNames(locale ? [locale] : undefined, { type: "region" }); } catch { /* old browser */ }
  const out: Option[] = [];
  for (const c of index(data).list) {
    if ((country && c.country !== country.toUpperCase()) || c.population < minPopulation) continue;
    out.push({ value: cityId(c), label: c.name, description: [c.region !== c.name ? c.region : "", names?.of(c.country) ?? c.country].filter(Boolean).join(", ") });
    if (limit && out.length >= limit) break;
  }
  return out;
}

/**
 * Markers from place names: cityMarkers(cities, ["Dublin", { city: "Cork", value: 40 }]).
 * Names that aren't found are skipped and returned in `missing`, so typos don't fail silently.
 */
export function cityMarkers(data: CityData, places: (string | (Omit<MapMarker, "lat" | "lon" | "label"> & { city: string; label?: string; country?: string }))[]) {
  const markers: MapMarker[] = [];
  const missing: string[] = [];
  for (const p of places) {
    const spec = typeof p === "string" ? { city: p } : p;
    const { city, country, label, ...rest } = spec as { city: string; country?: string; label?: string } & Omit<MapMarker, "lat" | "lon" | "label">;
    const c = findCity(data, city, { country });
    if (!c) { missing.push(city); continue; }
    markers.push({ ...rest, lat: c.lat, lon: c.lon, label: label ?? c.name });
  }
  return { markers, missing };
}
