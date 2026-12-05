import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { countryName } from "./presets";
import { MapControls, MapOverlay, useZoomPan } from "./mapkit";
import type { MapLine, MapMarker } from "./mapkit";

/** One country's outline, from `@psbailey/tidewater/maps/<CODE>`. Mercator, fitted to 1000 units on the long side. */
export type CountryShape = {
  code: string; width: number; height: number; d: string;
  /** Projection parameters, so latitude and longitude can be placed on the outline. */
  proj: MapProjection;
};

/** How a country or region file was projected. Files without `kind` are Mercator. */
export type MapProjection =
  | { kind?: "mercator"; k: number; tx: number; ty: number; lon0: number }
  | { kind: "conic"; k: number; tx: number; ty: number; lon0: number; phi0: number; phi1: number; phiC: number; lamC: number }
  | { kind: "albersUsa"; k: number; tx: number; ty: number };

const RAD = Math.PI / 180;
const wrap = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180;

/* Conic equal-area, as d3.geoConicEqualArea with rotate([-lon0, 0]), center([lamC, phiC]), parallels([phi0, phi1]). */
function conic(lat: number, lon: number, p: { k: number; tx: number; ty: number; lon0: number; phi0: number; phi1: number; phiC: number; lamC: number }) {
  const s0 = Math.sin(p.phi0 * RAD), n = (s0 + Math.sin(p.phi1 * RAD)) / 2, c = 1 + s0 * (2 * n - s0), r0 = Math.sqrt(c) / n;
  const raw = (lam: number, phi: number) => { const r = Math.sqrt(Math.max(0, c - 2 * n * Math.sin(phi))) / n; return [r * Math.sin(lam * n), r0 - r * Math.cos(lam * n)]; };
  const [cx, cy] = raw(p.lamC * RAD, p.phiC * RAD);
  const [x, y] = raw(wrap(lon - p.lon0) * RAD, lat * RAD);
  return { x: p.tx + p.k * (x - cx), y: p.ty - p.k * (y - cy) };
}

/** Position of a latitude and longitude on a country or region shape, in its SVG units. */
export function projectPoint(shape: Pick<CountryShape, "proj">, lat: number, lon: number) {
  const p = shape.proj;
  if (p.kind === "conic") return conic(lat, lon, p);
  if (p.kind === "albersUsa") {
    // d3.geoAlbersUsa: the lower 48, with Alaska (0.35×) and Hawaii as insets at fixed offsets.
    const { k, tx, ty } = p;
    if (lat > 50 && (lon < -129 || lon > 170)) return conic(lat, lon, { k: k * 0.35, tx: tx - 0.307 * k, ty: ty + 0.201 * k, lon0: -154, lamC: -2, phiC: 58.5, phi0: 55, phi1: 65 });
    if (lat < 30 && lon < -150) return conic(lat, lon, { k, tx: tx - 0.205 * k, ty: ty + 0.212 * k, lon0: -157, lamC: -3, phiC: 19.9, phi0: 8, phi1: 18 });
    return conic(lat, lon, { k, tx, ty, lon0: -96, lamC: -0.6, phiC: 38.7, phi0: 29.5, phi1: 45.5 });
  }
  const lam = wrap(lon - p.lon0) * RAD, phi = Math.max(-85, Math.min(85, lat)) * RAD;
  return { x: p.k * lam + p.tx, y: p.ty - p.k * Math.log(Math.tan(Math.PI / 4 + phi / 2)) };
}

/* Dots inside the outline, found by drawing the path off-screen. Returns null where Path2D is unavailable. */
function useDots(shape: CountryShape, enabled: boolean, count: number) {
  return useMemo(() => {
    if (!enabled || typeof Path2D === "undefined" || typeof document === "undefined") return null;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;
    const path = new Path2D(shape.d);
    const step = Math.max(shape.width, shape.height) / count;
    const out: [number, number][] = [];
    for (let y = step / 2; y < shape.height; y += step) for (let x = step / 2; x < shape.width; x += step) if (ctx.isPointInPath(path, x, y)) out.push([x, y]);
    return { pts: out, r: step * 0.36 };
  }, [shape, enabled, count]);
}

/**
 * One country on its own, filled or dotted, with optional markers. Import its shape first:
 * `import ie from "@psbailey/tidewater/maps/IE"` then `<CountryMap shape={ie} />`. Each shape loads only when imported.
 */
export function CountryMap({ shape, variant = "filled", color, markers = [], lines = [], zoomable = false, distanceUnit, onMarkerSelect, title, locale, dotCount = 60, maxHeight = 420, cluster, onClusterSelect }: {
  /** Merge nearby markers into numbered circles that split as people zoom in. */
  cluster?: boolean | number;
  onClusterSelect?: (members: MapMarker[]) => void;
  shape: CountryShape;
  variant?: "filled" | "dots";
  /** Fill or dot colour. Defaults to the accent at low strength. */
  color?: string;
  /** Pins, or sized bubbles when given a `value`. */
  markers?: MapMarker[];
  /** Routes between points, with optional distance labels. */
  lines?: MapLine[];
  /** Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. */
  zoomable?: boolean;
  distanceUnit?: "km" | "mi";
  onMarkerSelect?: (m: MapMarker) => void;
  /** Accessible name. Defaults to the country's name. */
  title?: string;
  locale?: string;
  /** Dots across the long side, for variant="dots". */
  dotCount?: number;
  /** Tallest the map may be, in pixels. Width follows. */
  maxHeight?: number;
}) {
  const id = useId();
  const name = title ?? countryName(shape.code, locale);
  const dots = useDots(shape, variant === "dots", dotCount);
  const [hover, setHover] = useState<string | null>(null);
  const zoom = useZoomPan(shape.width, shape.height, { enabled: zoomable });
  const project = useCallback((lat: number, lon: number) => projectPoint(shape, lat, lon), [shape]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const unit = Math.max(shape.width, shape.height) / 100;
  const fill = color ?? "color-mix(in srgb, var(--accent) 22%, var(--surface-2))";
  return (
    <figure className="tw-cmap" style={{ maxWidth: (maxHeight * shape.width) / shape.height }}>
      <div className="tw-cmap__frame">
      <svg viewBox={zoom.viewBox} className={`tw-cmap__svg${zoom.k > 1 ? " is-zoomed" : ""}`} role="img" aria-labelledby={`${id}-t`} {...zoom.svgProps}>
        <title id={`${id}-t`}>{name}</title>
        {dots && mounted
          ? dots.pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={dots.r} fill={color ?? "color-mix(in srgb, var(--accent) 45%, var(--surface-2))"} />)
          : <path d={shape.d} fill={fill} className="tw-cmap__shape" />}
        <MapOverlay markers={markers} lines={lines} project={project} unit={unit * 1.2} k={zoom.k} onMarkerSelect={onMarkerSelect} onHover={setHover} locale={locale} distanceUnit={distanceUnit}
          cluster={cluster} onClusterSelect={(m, at) => { if (zoomable) zoom.zoomAt(2.5, at.x, at.y); onClusterSelect?.(m); }} />
      </svg>
      <MapControls zoom={zoom} />
      </div>
      {(markers.length > 0 || lines.length > 0) && (
        <figcaption className="tw-map__foot">
          <span className="tw-sub" aria-live="polite">{hover ?? "\u00a0"}</span>
          <ul className="tw-sr">{markers.map((m) => <li key={m.label}>{[m.label, m.detail].filter(Boolean).join(", ")}</li>)}{lines.map((l, i) => <li key={`l${i}`}>{l.label ?? `Route ${i + 1}`}</li>)}</ul>
        </figcaption>
      )}
    </figure>
  );
}
