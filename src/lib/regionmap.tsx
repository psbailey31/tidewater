import { useCallback, useEffect, useId, useMemo, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { CountryShape } from "./countrymap";
import { projectPoint } from "./countrymap";
import { countryName } from "./presets";
import type { MapGroup } from "./worldmap";
import { MapControls, MapOverlay, MapScale, useZoomPan } from "./mapkit";
import type { MapLine, MapMarker } from "./mapkit";

/** A country split into its regions, from `@psbailey/tidewater/maps/regions/<CODE>` or loadRegionShape(). */
export type RegionShape = Omit<CountryShape, "d"> & {
  /** [region code, name, SVG path]. Codes drop the country prefix: "CA" for California, "D" for Dublin. */
  regions: [string, string, string][];
};

const GROUP_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/* Which region each dot falls in, worked out by drawing the paths off-screen. */
function useRegionDots(shape: RegionShape, enabled: boolean, count: number) {
  return useMemo(() => {
    if (!enabled || typeof Path2D === "undefined" || typeof document === "undefined") return null;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;
    const paths = shape.regions.map(([code, , d]) => ({ code, p: new Path2D(d) }));
    const step = Math.max(shape.width, shape.height) / count;
    const out: { x: number; y: number; code: string }[] = [];
    let last = 0;
    for (let y = step / 2; y < shape.height; y += step) {
      for (let x = step / 2; x < shape.width; x += step) {
        // Try the previous dot's region first: neighbouring dots usually share one.
        const order = [last, ...paths.keys()];
        for (const i of order) if (ctx.isPointInPath(paths[i].p, x, y)) { out.push({ x, y, code: paths[i].code }); last = i; break; }
      }
    }
    return { pts: out, r: step * 0.36 };
  }, [shape, enabled, count]);
}

/**
 * A country's states, provinces or counties, filled or dotted. Colour them like WorldMap:
 * `colors` per region wins, then `groups`, then `values` (shaded). Region codes match regionOptions().
 */
export function RegionMap({ shape, variant = "filled", values, groups, colors, markers = [], lines = [], zoomable = false, distanceUnit, onMarkerSelect, selected, onSelect, format = (v: number) => v.toLocaleString(), title, locale, legend = true, dotCount = 70, maxHeight = 460, cluster, onClusterSelect }: {
  /** Merge nearby markers into numbered circles that split as people zoom in. */
  cluster?: boolean | number;
  onClusterSelect?: (members: MapMarker[]) => void;
  shape: RegionShape;
  variant?: "filled" | "dots";
  values?: Record<string, number>;
  groups?: MapGroup[];
  colors?: Record<string, string>;
  /** Pins, or sized bubbles when given a `value`. */
  markers?: MapMarker[];
  /** Routes between points, with optional distance labels. */
  lines?: MapLine[];
  /** Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. */
  zoomable?: boolean;
  distanceUnit?: "km" | "mi";
  onMarkerSelect?: (m: MapMarker) => void;
  selected?: string | null;
  onSelect?: (regionCode: string) => void;
  format?: (v: number) => string;
  title?: string;
  locale?: string;
  /** Show the colour key. `"numbers"` writes the value range of each shade. */
  legend?: boolean | "numbers";
  dotCount?: number;
  maxHeight?: number;
}) {
  const id = useId();
  const [hover, setHover] = useState<string | null>(null);
  const [overText, setOverText] = useState<string | null>(null);
  const zoom = useZoomPan(shape.width, shape.height, { enabled: zoomable });
  const project = useCallback((lat: number, lon: number) => projectPoint(shape, lat, lon), [shape]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dots = useRegionDots(shape, variant === "dots", dotCount);
  const names = useMemo(() => new Map(shape.regions.map(([c, n]) => [c, n])), [shape]);
  const groupOf = useMemo(() => {
    const m = new Map<string, { label: string; color: string }>();
    groups?.forEach((g, i) => g.countries.forEach((c) => m.set(c.toUpperCase(), { label: g.label, color: g.color ?? GROUP_COLORS[i % 5] })));
    return m;
  }, [groups]);
  const level = useMemo(() => {
    const nums = Object.values(values ?? {}).filter((v) => v > 0).sort((a, b) => a - b);
    const q = (p: number) => nums[Math.floor(p * (nums.length - 1))] ?? 0;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    return (v: number | undefined) => (!v || v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4);
  }, [values]);
  const paint = (code: string): { className: string; style?: CSSProperties } => {
    const c = colors?.[code] ?? groupOf.get(code)?.color;
    return c ? { className: "", style: { fill: c } } : { className: `tw-heatmap__cell--${values ? level(values[code]) : 0}` };
  };
  const order = useMemo(() => shape.regions.map(([c]) => c)
    .sort((a, b) => (values?.[b] ?? 0) - (values?.[a] ?? 0) || (names.get(a) ?? a).localeCompare(names.get(b) ?? b)), [shape, values, names]);
  const onKey = (e: KeyboardEvent) => {
    const i = order.indexOf(hover ?? "");
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setHover(order[(i + 1) % order.length]); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setHover(order[(i - 1 + order.length) % order.length]); }
    else if ((e.key === "Enter" || e.key === " ") && hover) { e.preventDefault(); onSelect?.(hover); }
    else if (e.key === "Escape") setHover(null);
  };
  const shown = hover ?? selected ?? null;
  const describe = (c: string) => [names.get(c) ?? c, groupOf.get(c)?.label, values?.[c] !== undefined ? format(values[c]) : undefined].filter(Boolean).join(" · ");
  const unit = Math.max(shape.width, shape.height) / 100;
  const label = title ?? `${countryName(shape.code, locale)} by region`;

  return (
    <figure className={`tw-map tw-map--${variant}`} style={{ maxWidth: (maxHeight * shape.width) / shape.height }}>
      <div className="tw-map__frame" tabIndex={0} role="group" aria-labelledby={`${id}-t`} aria-describedby={`${id}-r`} onKeyDown={onKey} onBlur={() => setHover(null)}>
        <svg viewBox={zoom.viewBox} className={`tw-map__svg${onSelect ? " is-clickable" : ""}${zoom.k > 1 ? " is-zoomed" : ""}`} aria-hidden="true" {...zoom.svgProps} onMouseLeave={() => setHover(null)}>
          {variant === "dots" && dots && mounted
            ? dots.pts.map((d) => {
              const p = paint(d.code);
              return (
                <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={dots.r} className={`tw-map__dot ${p.className}${d.code === shown ? " is-on" : ""}`} style={p.style}
                  onMouseEnter={() => setHover(d.code)} onClick={() => { if (!zoom.dragged()) onSelect?.(d.code); }} />
              );
            })
            : shape.regions.map(([code, , d]) => {
              const p = paint(code);
              return (
                <path key={code} data-code={code} d={d} className={`tw-map__shape tw-map__shape--region ${p.className}${code === shown ? " is-on" : ""}`} style={p.style}
                  onMouseEnter={() => setHover(code)} onClick={() => { if (!zoom.dragged()) onSelect?.(code); }} />
              );
            })}
          <MapOverlay markers={markers} lines={lines} project={project} unit={unit} k={zoom.k} onMarkerSelect={onMarkerSelect} onHover={setOverText} locale={locale} format={format} distanceUnit={distanceUnit}
            cluster={cluster} onClusterSelect={(m, at) => { if (zoomable) zoom.zoomAt(2.5, at.x, at.y); onClusterSelect?.(m); }} />
        </svg>
        <MapControls zoom={zoom} />
      </div>
      <figcaption className="tw-map__foot">
        <span id={`${id}-t`} className="tw-sr">{label}</span>
        <span id={`${id}-r`} className="tw-sub" aria-live="polite">{overText ?? (shown ? describe(shown) : "\u00a0")}</span>
        {legend && (
          <span className="tw-map__legends">
            {groups?.map((g, i) => <span key={g.label} className="tw-legend__item"><i style={{ background: g.color ?? GROUP_COLORS[i % 5] }} />{g.label}</span>)}
            {values && <MapScale values={values} format={format} numbers={legend === "numbers"} />}
          </span>
        )}
      </figcaption>
      <table className="tw-sr">
        <caption>{label}</caption>
        <tbody>
          {order.filter((c) => values?.[c] !== undefined || groupOf.has(c)).map((c) => (
            <tr key={c}><th scope="row">{names.get(c) ?? c}</th><td>{[groupOf.get(c)?.label, values?.[c] !== undefined ? format(values[c]) : ""].filter(Boolean).join(", ")}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
