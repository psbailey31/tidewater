// Shared projection choice for country and region files. The client mirrors these in projectPoint().
import { geoAlbersUsa, geoBounds, geoCentroid, geoConicEqualArea, geoMercator, geoPath } from "d3-geo";

/**
 * Fits a projection to `shape` (a Feature or FeatureCollection) inside a 1000-unit box and returns
 * the d3 projection, the shifted origin, and the parameters projectPoint() needs.
 * - US: Albers USA (lower 48 with Alaska and Hawaii as insets).
 * - Others: conic equal-area on parallels at 1/6 and 5/6 of the country's latitudes; Mercator when the
 *   country straddles the equator so tightly that a conic degenerates.
 */
export function fitProjection(cc, shape) {
  let proj, meta;
  if (cc === "US") {
    proj = geoAlbersUsa().fitSize([1000, 1000], shape);
    meta = { kind: "albersUsa" };
  } else {
    const [[, s], [, n]] = geoBounds(shape);
    const lon0 = geoCentroid(shape)[0];
    const phi0 = s + (n - s) / 6, phi1 = n - (n - s) / 6;
    const nCone = (Math.sin((phi0 * Math.PI) / 180) + Math.sin((phi1 * Math.PI) / 180)) / 2;
    if (Math.abs(nCone) < 0.05) {
      proj = geoMercator().rotate([-lon0, 0]).fitSize([1000, 1000], shape);
      meta = { kind: "mercator", lon0: +lon0.toFixed(4) };
    } else {
      const phiC = (s + n) / 2;
      proj = geoConicEqualArea().rotate([-lon0, 0]).center([0, phiC]).parallels([phi0, phi1]).fitSize([1000, 1000], shape);
      meta = { kind: "conic", lon0: +lon0.toFixed(4), phi0: +phi0.toFixed(4), phi1: +phi1.toFixed(4), phiC: +phiC.toFixed(4), lamC: 0 };
    }
  }
  const [[x0, y0], [x1, y1]] = geoPath(proj).bounds(shape);
  const [tx, ty] = proj.translate();
  proj.translate([tx - x0, ty - y0]);
  return {
    proj,
    width: Math.ceil(x1 - x0),
    height: Math.ceil(y1 - y0),
    params: { ...meta, k: +proj.scale().toFixed(4), tx: +(tx - x0).toFixed(2), ty: +(ty - y0).toFixed(2) },
  };
}
