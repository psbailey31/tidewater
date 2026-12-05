/* Distance and route helpers for maps. Pure maths, no data. */

export type LatLon = { lat: number; lon: number };
const R_KM = 6371.0088; // mean Earth radius
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Great-circle distance in kilometres (haversine). Dublin → London ≈ 464 km. */
export function distanceKm(a: LatLon, b: LatLon) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "464 km" or "288 mi". Miles by default where the locale uses them (US, GB, Liberia, Myanmar). */
export function formatDistance(km: number, { locale, unit }: { locale?: string; unit?: "km" | "mi" } = {}) {
  const region = (() => { try { return new Intl.Locale(locale ?? navigator.language).maximize().region; } catch { return undefined; } })();
  const u = unit ?? (region && ["US", "GB", "LR", "MM"].includes(region) ? "mi" : "km");
  const v = u === "mi" ? km / 1.609344 : km;
  const unitName = u === "mi" ? "mile" : "kilometer";
  return new Intl.NumberFormat(locale, { style: "unit", unit: unitName, unitDisplay: "short", maximumFractionDigits: v < 10 ? 1 : 0 }).format(v);
}

/** Initial compass bearing from a to b, 0–360° (0 = north). */
export function bearing(a: LatLon, b: LatLon) {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

/** Points along the shortest path over the globe between a and b (for drawing curved routes). */
export function greatCircle(a: LatLon, b: LatLon, steps = 64): LatLon[] {
  const p1 = [rad(a.lat), rad(a.lon)], p2 = [rad(b.lat), rad(b.lon)];
  const d = distanceKm(a, b) / R_KM;
  if (d < 1e-9) return [a, b];
  const out: LatLon[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1[0]) * Math.cos(p1[1]) + B * Math.cos(p2[0]) * Math.cos(p2[1]);
    const y = A * Math.cos(p1[0]) * Math.sin(p1[1]) + B * Math.cos(p2[0]) * Math.sin(p2[1]);
    const z = A * Math.sin(p1[0]) + B * Math.sin(p2[0]);
    out.push({ lat: deg(Math.atan2(z, Math.hypot(x, y))), lon: deg(Math.atan2(y, x)) });
  }
  return out;
}

/** Halfway point along the great circle, for placing a label on a route. */
export const midpoint = (a: LatLon, b: LatLon) => greatCircle(a, b, 2)[1];

/** Total length of a route through several points, in km. */
export const routeKm = (pts: LatLon[]) => pts.slice(1).reduce((s, p, i) => s + distanceKm(pts[i], p), 0);
