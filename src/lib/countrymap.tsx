import { useEffect, useId, useMemo, useState } from "react";
import { countryName } from "./presets";
import type { MapMarker } from "./worldmap";

/** One country's outline, from `@psbailey/tidewater/maps/<CODE>`. Mercator, fitted to 1000 units on the long side. */
export type CountryShape = {
  code: string; width: number; height: number; d: string;
  /** Mercator parameters, so latitude and longitude can be placed on the outline. */
  proj: { k: number; tx: number; ty: number; lon0: number };
};

/** Position of a latitude and longitude on a country shape, in its SVG units. */
export function projectPoint(shape: CountryShape, lat: number, lon: number) {
  const { k, tx, ty, lon0 } = shape.proj;
  let l = lon - lon0;
  l = ((((l + 180) % 360) + 360) % 360) - 180;
  const lam = (l * Math.PI) / 180, phi = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return { x: k * lam + tx, y: ty - k * Math.log(Math.tan(Math.PI / 4 + phi / 2)) };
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
export function CountryMap({ shape, variant = "filled", color, markers = [], onMarkerSelect, title, locale, dotCount = 60, maxHeight = 420 }: {
  shape: CountryShape;
  variant?: "filled" | "dots";
  /** Fill or dot colour. Defaults to the accent at low strength. */
  color?: string;
  markers?: MapMarker[];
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
  const [hover, setHover] = useState<MapMarker | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const unit = Math.max(shape.width, shape.height) / 100;
  const fill = color ?? "color-mix(in srgb, var(--accent) 22%, var(--surface-2))";
  return (
    <figure className="tw-cmap" style={{ maxWidth: (maxHeight * shape.width) / shape.height }}>
      <svg viewBox={`0 0 ${shape.width} ${shape.height}`} className="tw-cmap__svg" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>{name}</title>
        {dots && mounted
          ? dots.pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={dots.r} fill={color ?? "color-mix(in srgb, var(--accent) 45%, var(--surface-2))"} />)
          : <path d={shape.d} fill={fill} className="tw-cmap__shape" />}
        {markers.map((m) => {
          const p = projectPoint(shape, m.lat, m.lon);
          return (
            <g key={`${m.label}-${m.lat}-${m.lon}`} className={`tw-map__marker tw-map__marker--${m.tone ?? "accent"}${onMarkerSelect ? " is-clickable" : ""}`}
              onMouseEnter={() => setHover(m)} onMouseLeave={() => setHover(null)} onClick={() => onMarkerSelect?.(m)}>
              <circle cx={p.x} cy={p.y} r={unit * 2.4} className="tw-map__ring" strokeWidth={unit * 0.5} />
              <circle cx={p.x} cy={p.y} r={unit * 1.1} />
            </g>
          );
        })}
      </svg>
      {markers.length > 0 && (
        <figcaption className="tw-map__foot">
          <span className="tw-sub" aria-live="polite">{hover ? hover.label : "\u00a0"}</span>
          <ul className="tw-sr">{markers.map((m) => <li key={m.label}>{m.label}</li>)}</ul>
        </figcaption>
      )}
    </figure>
  );
}
