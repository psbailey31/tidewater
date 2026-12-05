import { useCallback, useEffect, useId, useMemo, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { GRID_COLS, GRID_COUNTRIES, GRID_LAT_BOTTOM, GRID_LAT_TOP, GRID_ROWS, GRID_ROWS_RLE } from "./geo.gen";
import { countryName } from "./presets";
import { MapControls, MapOverlay, MapScale, useZoomPan } from "./mapkit";
import { distanceKm, formatDistance } from "./geo";
import { nightPolygon } from "./clock";

/* The moment to shade night for: live (updated each minute) for true, fixed for a date, none otherwise. */
function useNightAt(night: boolean | Date | number | undefined) {
  const fixed = night === true || night === false || night === undefined ? null : new Date(night).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (night !== true) return;
    const t = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(t);
  }, [night]);
  return night === true ? now : fixed;
}
import type { MapLine, MapMarker } from "./mapkit";

export type { MapLine, MapMarker } from "./mapkit";

type Cell = { r: number; c: number; code: string };
let CELLS: Cell[] | null = null;
let LOOKUP: (string | null)[][] | null = null;
function decode() {
  if (CELLS && LOOKUP) return { cells: CELLS, lookup: LOOKUP };
  const cells: Cell[] = [];
  const lookup: (string | null)[][] = [];
  GRID_ROWS_RLE.forEach((row, r) => {
    const line: (string | null)[] = [];
    for (const run of row.split(" ")) {
      const [id, len] = run.split(".").map((x) => parseInt(x, 36));
      const code = id ? GRID_COUNTRIES[id - 1] : null;
      for (let k = 0; k < len; k++) { if (code) cells.push({ r, c: line.length, code }); line.push(code); }
    }
    lookup.push(line);
  });
  CELLS = cells; LOOKUP = lookup;
  return { cells, lookup };
}

/** Country outlines for variant="filled", from `@psbailey/tidewater/maps/world`. */
export type WorldShapes = { width: number; height: number; latTop: number; shapes: [string, string][] };

/** Grid position of a latitude and longitude on the dot map, for placing your own SVG. */
export const mapPoint = (lat: number, lon: number) => ({
  x: ((lon + 180) / 360) * GRID_COLS,
  y: ((GRID_LAT_TOP - lat) / (GRID_LAT_TOP - GRID_LAT_BOTTOM)) * GRID_ROWS,
});

export type MapGroup = { label: string; countries: string[]; color?: string };

const GROUP_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/**
 * A map of the world, dotted (default) or filled with real outlines. Colour countries three ways, which combine:
 * `colors` per country wins, then `groups` (named sets, each its own colour, with a legend), then `values` (shaded by amount).
 */
export function WorldMap({ variant = "dots", shapes, values, groups, colors, markers = [], lines = [], zoomable = false, onMarkerSelect, distanceUnit, night, selected, onSelect, format = (v: number) => v.toLocaleString(), locale, title = "World map", legend = true, cluster, onClusterSelect }: {
  /** Merge nearby markers into numbered circles that split as people zoom in. Clicking one zooms to it (when `zoomable`). */
  cluster?: boolean | number;
  /** Called with the markers inside a clicked cluster. */
  onClusterSelect?: (members: MapMarker[]) => void;
  variant?: "dots" | "filled";
  /** Required for variant="filled": `import world from "@psbailey/tidewater/maps/world"`. Kept separate so dot maps stay small. */
  shapes?: WorldShapes;
  /** Number per ISO 3166-1 alpha-2 code, such as { IE: 120, US: 940 }. Shaded from light to strong accent. */
  values?: Record<string, number>;
  /** Named sets of countries, each in its own colour: [{ label: "Customers", countries: ["IE", "GB"] }]. */
  groups?: MapGroup[];
  /** Exact colour per country, such as { IE: "var(--ok)", FR: "#c26a1c" }. Wins over groups and values. */
  colors?: Record<string, string>;
  /** Points to pin. Give them a `value` to draw sized bubbles instead of pins. */
  markers?: MapMarker[];
  /** Routes between two points, drawn along the shortest path over the globe, with optional distance labels. */
  lines?: MapLine[];
  /** Adds zoom buttons, Ctrl/⌘ + wheel and double-click zoom, and drag to pan. */
  zoomable?: boolean;
  onMarkerSelect?: (m: MapMarker) => void;
  /** Distance labels in kilometres (default) or miles. */
  distanceUnit?: "km" | "mi";
  /** Shades the half of the world where it is night: true for now (kept up to date), or a date. */
  night?: boolean | Date | number;
  selected?: string | null;
  onSelect?: (code: string) => void;
  format?: (v: number) => string;
  locale?: string;
  title?: string;
  /** Show the colour key. `"numbers"` writes the value range of each shade instead of "Less … More". */
  legend?: boolean | "numbers";
}) {
  const id = useId();
  const filled = variant === "filled" && !!shapes;
  const [hover, setHover] = useState<string | null>(null);
  const [overText, setOverText] = useState<string | null>(null);

  const groupOf = useMemo(() => {
    const m = new Map<string, { label: string; color: string }>();
    groups?.forEach((g, i) => g.countries.forEach((c) => m.set(c.toUpperCase(), { label: g.label, color: g.color ?? GROUP_COLORS[i % 5] })));
    return m;
  }, [groups]);
  const ranked = useMemo(() => {
    const keys = new Set([...Object.keys(values ?? {}), ...groupOf.keys(), ...Object.keys(colors ?? {})]);
    return [...keys].sort((a, b) => (values?.[b] ?? 0) - (values?.[a] ?? 0) || countryName(a, locale).localeCompare(countryName(b, locale)));
  }, [values, groupOf, colors, locale]);
  const level = useMemo(() => {
    const nums = Object.values(values ?? {}).filter((v) => v > 0).sort((a, b) => a - b);
    const q = (p: number) => nums[Math.floor(p * (nums.length - 1))] ?? 0;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    return (v: number | undefined) => (!v || v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4);
  }, [values]);

  /** Explicit colour for a country, or null to use the value shading class. */
  const colorOf = (code: string) => colors?.[code] ?? groupOf.get(code)?.color ?? null;
  const paint = (code: string): { className: string; style?: CSSProperties } => {
    const c = colorOf(code);
    return c ? { className: "", style: { fill: c } } : { className: `tw-heatmap__cell--${values ? level(values[code]) : 0}` };
  };

  const onKey = (e: KeyboardEvent) => {
    if (!ranked.length) return;
    const i = ranked.indexOf(hover ?? "");
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setHover(ranked[(i + 1) % ranked.length]); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setHover(ranked[(i - 1 + ranked.length) % ranked.length]); }
    else if ((e.key === "Enter" || e.key === " ") && hover) { e.preventDefault(); onSelect?.(hover); }
    else if (e.key === "Escape") setHover(null);
  };
  const shown = hover ?? selected ?? null;
  const describe = (code: string) => [countryName(code, locale), groupOf.get(code)?.label, values?.[code] !== undefined ? format(values[code]) : undefined].filter(Boolean).join(" · ");

  // Dot variant
  const { cells, lookup } = decode();
  const W = filled ? shapes!.width : GRID_COLS, H = filled ? shapes!.height : GRID_ROWS;
  const zoom = useZoomPan(W, H, { enabled: zoomable });
  const codeAt = (e: MouseEvent<SVGSVGElement>) => {
    const p = zoom.toSvg(e);
    return lookup[Math.floor(p.y)]?.[Math.floor(p.x)] ?? null;
  };
  // Filled variant: 1 unit per degree, so markers use lon/lat directly.
  const latTop = shapes?.latTop ?? 0;
  const toXY = useCallback((lat: number, lon: number) => (filled ? { x: lon + 180, y: latTop - lat } : mapPoint(lat, lon)), [filled, latTop]);
  const nightAt = useNightAt(night);
  const nightD = useMemo(() => (nightAt === null ? null : `${nightPolygon(nightAt).map((p, i) => { const q = toXY(p.lat, p.lon); return `${i ? "L" : "M"}${q.x.toFixed(2)},${q.y.toFixed(2)}`; }).join("")}Z`), [nightAt, toXY]);
  const unit = filled ? 1.6 : 0.8;

  return (
    <figure className={`tw-map tw-map--${filled ? "filled" : "dots"}`}>
      <div className="tw-map__frame" tabIndex={0} role="group" aria-labelledby={`${id}-t`} aria-describedby={`${id}-r`} onKeyDown={onKey} onBlur={() => setHover(null)}>
        <svg viewBox={zoom.viewBox} className={`tw-map__svg${onSelect ? " is-clickable" : ""}${zoom.k > 1 ? " is-zoomed" : ""}`} aria-hidden="true" {...zoom.svgProps}
          onMouseMove={filled ? undefined : (e) => setHover(codeAt(e))} onMouseLeave={() => setHover(null)}
          onClick={filled ? undefined : (e) => { if (zoom.dragged()) return; const c = codeAt(e); if (c && onSelect) onSelect(c); }}>
          {filled
            ? shapes!.shapes.map(([code, d]) => {
              const p = paint(code);
              return (
                <path key={code} data-code={code} d={d} className={`tw-map__shape ${p.className}${code === shown ? " is-on" : ""}`} style={p.style}
                  onMouseEnter={() => setHover(code)} onClick={() => { if (!zoom.dragged()) onSelect?.(code); }} />
              );
            })
            : cells.map((d) => {
              const p = paint(d.code);
              return <circle key={`${d.r}-${d.c}`} cx={d.c + 0.5} cy={d.r + 0.5} r={0.36} className={`tw-map__dot ${p.className}${d.code === shown ? " is-on" : ""}`} style={p.style} />;
            })}
          {nightD && <path d={nightD} className="tw-map__night" />}
          <MapOverlay markers={markers} lines={lines} project={toXY} unit={unit} k={zoom.k} wrapWidth={W} onMarkerSelect={onMarkerSelect} onHover={setOverText} locale={locale} format={format} distanceUnit={distanceUnit}
            cluster={cluster} onClusterSelect={(m, at) => { if (zoomable) zoom.zoomAt(2.5, at.x, at.y); onClusterSelect?.(m); }} />
        </svg>
        <MapControls zoom={zoom} />
      </div>
      <figcaption className="tw-map__foot">
        <span id={`${id}-t`} className="tw-sr">{title}</span>
        <span id={`${id}-r`} className="tw-sub" aria-live="polite">{overText ?? (shown ? describe(shown) : "\u00a0")}</span>
        {legend && (
          <span className="tw-map__legends">
            {groups?.map((g, i) => <span key={g.label} className="tw-legend__item"><i style={{ background: g.color ?? GROUP_COLORS[i % 5] }} />{g.label}</span>)}
            {values && <MapScale values={values} format={format} numbers={legend === "numbers"} />}
          </span>
        )}
      </figcaption>
      {(ranked.length > 0 || markers.length > 0 || lines.length > 0) && (
        <table className="tw-sr">
          <caption>{title}</caption>
          <tbody>
            {ranked.map((c) => <tr key={c}><th scope="row">{countryName(c, locale)}</th><td>{[groupOf.get(c)?.label, values?.[c] !== undefined ? format(values[c]) : ""].filter(Boolean).join(", ")}</td></tr>)}
            {markers.map((m) => <tr key={m.label}><th scope="row">{m.label}</th><td>{[m.value !== undefined ? format(m.value) : null, m.detail, `${m.lat.toFixed(2)}, ${m.lon.toFixed(2)}`].filter(Boolean).join(", ")}</td></tr>)}
            {lines.map((l, i) => <tr key={`line-${i}`}><th scope="row">{l.label ?? `Route ${i + 1}`}</th><td>{formatDistance(distanceKm(l.from, l.to), { locale, unit: distanceUnit })}</td></tr>)}
          </tbody>
        </table>
      )}
    </figure>
  );
}
