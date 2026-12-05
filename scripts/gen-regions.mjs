// Generates src/maps/regions/<CODE>.ts: one country's first-level regions (states, provinces, counties),
// simplified with shared borders kept, in the same kind of Mercator fit as the country outlines.
// Source: Natural Earth 1:10m admin-1 states and provinces (public domain). Download it once:
//   curl -sSL -o admin1.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
// then run: node scripts/gen-regions.mjs path/to/admin1.geojson
import { readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { topology } from "topojson-server";
import { presimplify, quantile, simplify } from "topojson-simplify";
import { feature, merge } from "topojson-client";
import { geoArea, geoCentroid, geoDistance, geoPath } from "d3-geo";
import { fitProjection } from "./projection.mjs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const iso = require("i18n-iso-countries");
const topo50 = require("world-atlas/countries-50m.json");

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/gen-regions.mjs path/to/ne_10m_admin_1_states_provinces.geojson");
const root = resolve(import.meta.dirname, "..");
const outDir = join(root, "src/maps/regions");
const MAX_POINTS = 6000;          // per country after simplification
const ONLY = { FR: ([x, y]) => y > 35 && x > -10 && x < 20 };
// Whole regions that are kept even though they are far from the mainland.
const ALWAYS = { US: ["HI"] };

// Names already used by regionOptions(), so merged regions (Dublin's four parts) read the same.
const presets = readFileSync(join(root, "src/lib/presets.tsx"), "utf8");
const presetNames = {};
for (const m of presets.matchAll(/^\s+([A-Z]{2}): r\("([^"]+)"\)/gm)) {
  presetNames[m[1]] = Object.fromEntries(m[2].split("|").map((x) => x.split(":")));
}

// Main landmass per country, from the country outlines: regions far from it (Hawaii, French Guiana) are left out.
const mainland = {};
for (const f of feature(topo50, topo50.objects.countries).features) {
  const cc = iso.numericToAlpha2(String(f.id).padStart(3, "0"));
  if (!cc) continue;
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
  const parts = polys.map((c) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c } }));
  const areas = parts.map((x) => geoArea(x));
  const i = areas.indexOf(Math.max(...areas));
  mainland[cc] = { area: areas[i], centroid: geoCentroid(parts[i]) };
}
const MIN_RING = 6; // projected area (in 1000-unit map space) below which an island is too small to see

// GeoJSON (RFC 7946) winds outer rings counter-clockwise; d3-geo expects clockwise and would read such a
// ring as "the whole globe except this shape". Reverse any polygon that claims more than half the sphere.
const rewindPolygon = (rings) => {
  const poly = { type: "Polygon", coordinates: rings };
  return geoArea(poly) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
};
const rewind = (g) => (g.type === "Polygon" ? { ...g, coordinates: rewindPolygon(g.coordinates) }
  : g.type === "MultiPolygon" ? { ...g, coordinates: g.coordinates.map(rewindPolygon) } : g);

const all = JSON.parse(readFileSync(src, "utf8")).features.map((f) => (f.geometry ? { ...f, geometry: rewind(f.geometry) } : f));
const byCountry = new Map();
for (const f of all) {
  const cc = f.properties.iso_a2;
  if (!/^[A-Z]{2}$/.test(cc) || !f.geometry) continue;
  if (!byCountry.has(cc)) byCountry.set(cc, []);
  byCountry.get(cc).push(f);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
let files = 0, bytes = 0, regionsTotal = 0;
const sizes = [];

for (const [cc, feats] of byCountry) {
  // Region code without the country prefix; fall back to Natural Earth's own code when ISO is missing.
  const codeOf = (p) => {
    const iso = String(p.iso_3166_2 ?? "");
    const m = /^[A-Z]{2}-([A-Z0-9]{1,3})$/.exec(iso);
    return m ? m[1] : String(p.adm1_code ?? p.name).replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase();
  };
  const fc = { type: "FeatureCollection", features: feats.map((f) => ({ type: "Feature", properties: { code: codeOf(f.properties), name: f.properties.name_en || f.properties.name || f.properties.name_local || codeOf(f.properties) }, geometry: f.geometry })) };

  // Main landmass from the country outline; fall back to the largest region part.
  let maxArea, mainCentroid;
  if (mainland[cc]) ({ area: maxArea, centroid: mainCentroid } = mainland[cc]);
  else {
    const parts = fc.features.flatMap((f) => (f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates]))
      .map((c) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c } }));
    const areas = parts.map((x) => geoArea(x));
    maxArea = Math.max(...areas);
    mainCentroid = geoCentroid(parts[areas.indexOf(maxArea)]);
  }
  fc.features = fc.features.filter((f) => {
    const c = geoCentroid(f);
    if (ONLY[cc] && !ONLY[cc](c)) return false;
    if (ALWAYS[cc]?.includes(f.properties.code)) return true;
    return geoArea(f) >= 0.1 * maxArea || (geoDistance(c, mainCentroid) * 180) / Math.PI <= 30;
  });
  if (!fc.features.length) continue;

  // Simplify with shared borders kept, so neighbouring regions meet without gaps.
  let topo = presimplify(topology({ regions: fc }, 1e5));
  const points = topo.arcs.reduce((s, a) => s + a.length, 0);
  // quantile(topo, p) is the weight that keeps fraction p of the points.
  if (points > MAX_POINTS) topo = simplify(topo, quantile(topo, MAX_POINTS / points));

  // Merge pieces that share a code (Dublin's four council areas become one Dublin).
  const geoms = topo.objects.regions.geometries;
  const groups = new Map();
  for (const g of geoms) { const k = g.properties.code; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g); }
  const merged = [...groups].map(([code, gs]) => ({
    type: "Feature",
    properties: { code, name: presetNames[cc]?.[code] ?? gs.map((g) => g.properties.name).filter(Boolean).sort((a, b) => a.length - b.length)[0] ?? code },
    geometry: gs.length === 1 ? feature(topo, gs[0]).geometry : merge(topo, gs),
  }));
  // Simplifying can flip tiny rings (Chesapeake Bay islands); rewind again and drop rings that collapsed.
  for (const f of merged) {
    f.geometry = rewind(f.geometry);
    if (f.geometry.type === "MultiPolygon") f.geometry.coordinates = f.geometry.coordinates.filter((rings) => rings[0]?.length >= 4);
  }
  const shape = { type: "FeatureCollection", features: merged };

  const fit = fitProjection(cc, shape);
  const path = geoPath(fit.proj).digits(1);
  // Drop islands too small to see; always keep a region's largest piece so no region disappears.
  const trim = (f) => {
    if (f.geometry.type !== "MultiPolygon") return f;
    const polys = f.geometry.coordinates.map((c) => ({ c, a: path.area({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c } }) }));
    const biggest = Math.max(...polys.map((x) => x.a));
    const kept = polys.filter((x) => x.a >= MIN_RING || x.a === biggest).map((x) => x.c);
    return { ...f, geometry: { type: "MultiPolygon", coordinates: kept } };
  };
  const regions = merged.map(trim).map((f) => [f.properties.code, f.properties.name, path(f)]).filter((r) => r[2])
    .sort((a, b) => a[1].localeCompare(b[1]));
  const meta = { code: cc, width: fit.width, height: fit.height, proj: fit.params };
  const out = `// Generated by scripts/gen-regions.mjs from Natural Earth 1:10m admin-1 (public domain). Do not edit by hand.
import type { RegionShape } from "../../lib/regionmap";
const shape: RegionShape = { ...${JSON.stringify(meta)}, regions: ${JSON.stringify(regions)} };
export default shape;
`;
  writeFileSync(join(outDir, `${cc}.ts`), out);
  files++; bytes += out.length; regionsTotal += regions.length; sizes.push([cc, out.length, regions.length]);
}
sizes.sort((a, b) => b[1] - a[1]);
console.log(`regions: ${files} countries, ${regionsTotal} regions, ${(bytes / 1024 / 1024).toFixed(2)} MB; largest ${sizes.slice(0, 4).map(([c, b, n]) => `${c} ${(b / 1024).toFixed(0)} KB/${n}`).join(", ")}`);
