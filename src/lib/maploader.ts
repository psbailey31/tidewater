import type { CountryShape } from "./countrymap";
import type { RegionShape } from "./regionmap";
import type { WorldShapes } from "./worldmap";

/* On-demand map loaders. Each shape is its own file in the package, fetched only when asked for,
   so a drill-down (world → country → regions) never ships every map up front. */

const countryFiles = import.meta.glob<{ default: CountryShape }>(["../maps/*.ts", "!../maps/world.ts", "!../maps/cities.ts"]);
const regionFiles = import.meta.glob<{ default: RegionShape }>("../maps/regions/*.ts");
const key = (dir: string, code: string) => `../maps/${dir}${code.toUpperCase()}.ts`;

/** Country codes that have an outline file. */
export const countryShapeCodes = Object.keys(countryFiles).map((k) => k.slice(8, -3)).sort();
/** Country codes that have a regions file (states, provinces, counties). */
export const regionShapeCodes = Object.keys(regionFiles).map((k) => k.slice(16, -3)).sort();

/** Whether a country has a regions file, so you can disable drill-down where there is none. */
export const hasRegions = (code: string) => key("regions/", code) in regionFiles;

/** A country's outline, loaded on demand. Resolves to null for unknown codes. */
export async function loadCountryShape(code: string): Promise<CountryShape | null> {
  const load = countryFiles[key("", code)];
  return load ? (await load()).default : null;
}

/** A country's states, provinces or counties, loaded on demand. Resolves to null when there is no file. */
export async function loadRegionShape(code: string): Promise<RegionShape | null> {
  const load = regionFiles[key("regions/", code)];
  return load ? (await load()).default : null;
}

/** The filled world outlines (100 KB), loaded on demand. */
export async function loadWorldShapes(): Promise<WorldShapes> {
  return (await import("../maps/world")).default;
}
