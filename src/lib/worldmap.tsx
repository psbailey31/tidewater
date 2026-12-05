import { useId, useMemo, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { GRID_COLS, GRID_COUNTRIES, GRID_LAT_BOTTOM, GRID_LAT_TOP, GRID_ROWS, GRID_ROWS_RLE } from "./geo.gen";
import { countryName } from "./presets";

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

export type MapMarker = { lat: number; lon: number; label: string; tone?: "accent" | "ok" | "warn" | "bad" };
export type MapGroup = { label: string; countries: string[]; color?: string };

const GROUP_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/**
 * A map of the world, dotted (default) or filled with real outlines. Colour countries three ways, which combine:
 * `colors` per country wins, then `groups` (named sets, each its own colour, with a legend), then `values` (shaded by amount).
 */
export function WorldMap({ variant = "dots", shapes, values, groups, colors, markers = [], selected, onSelect, format = (v: number) => v.toLocaleString(), locale, title = "World map", legend = true }: {
  variant?: "dots" | "filled";
  /** Required for variant="filled": `import world from "@psbailey/tidewater/maps/world"`. Kept separate so dot maps stay small. */
  shapes?: WorldShapes;
  /** Number per ISO 3166-1 alpha-2 code, such as { IE: 120, US: 940 }. Shaded from light to strong accent. */
  values?: Record<string, number>;
  /** Named sets of countries, each in its own colour: [{ label: "Customers", countries: ["IE", "GB"] }]. */
  groups?: MapGroup[];
  /** Exact colour per country, such as { IE: "var(--ok)", FR: "#c26a1c" }. Wins over groups and values. */
  colors?: Record<string, string>;
  markers?: MapMarker[];
  selected?: string | null;
  onSelect?: (code: string) => void;
  format?: (v: number) => string;
  locale?: string;
  title?: string;
  legend?: boolean;
}) {
  const id = useId();
  const filled = variant === "filled" && !!shapes;
  const [hover, setHover] = useState<string | null>(null);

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
  const codeAt = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - b.left) / b.width) * GRID_COLS), r = Math.floor(((e.clientY - b.top) / b.height) * GRID_ROWS);
    return lookup[r]?.[c] ?? null;
  };
  // Filled variant: 1 unit per degree, so markers use lon/lat directly.
  const toXY = (lat: number, lon: number) => (filled ? { x: lon + 180, y: shapes!.latTop - lat } : mapPoint(lat, lon));
  const vb = filled ? `0 0 ${shapes!.width} ${shapes!.height}` : `0 0 ${GRID_COLS} ${GRID_ROWS}`;
  const unit = filled ? 1.6 : 0.8;

  return (
    <figure className={`tw-map tw-map--${filled ? "filled" : "dots"}`}>
      <div className="tw-map__frame" tabIndex={0} role="group" aria-labelledby={`${id}-t`} aria-describedby={`${id}-r`} onKeyDown={onKey} onBlur={() => setHover(null)}>
        <svg viewBox={vb} className={`tw-map__svg${onSelect ? " is-clickable" : ""}`} aria-hidden="true"
          onMouseMove={filled ? undefined : (e) => setHover(codeAt(e))} onMouseLeave={() => setHover(null)}
          onClick={filled ? undefined : (e) => { const c = codeAt(e); if (c && onSelect) onSelect(c); }}>
          {filled
            ? shapes!.shapes.map(([code, d]) => {
              const p = paint(code);
              return (
                <path key={code} data-code={code} d={d} className={`tw-map__shape ${p.className}${code === shown ? " is-on" : ""}`} style={p.style}
                  onMouseEnter={() => setHover(code)} onClick={() => onSelect?.(code)} />
              );
            })
            : cells.map((d) => {
              const p = paint(d.code);
              return <circle key={`${d.r}-${d.c}`} cx={d.c + 0.5} cy={d.r + 0.5} r={0.36} className={`tw-map__dot ${p.className}${d.code === shown ? " is-on" : ""}`} style={p.style} />;
            })}
          {markers.map((m) => {
            const p = toXY(m.lat, m.lon);
            return (
              <g key={`${m.label}-${m.lat}-${m.lon}`} className={`tw-map__marker tw-map__marker--${m.tone ?? "accent"}`}>
                <circle cx={p.x} cy={p.y} r={unit * 2} className="tw-map__ring" strokeWidth={unit * 0.45} /><circle cx={p.x} cy={p.y} r={unit * 0.75} />
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="tw-map__foot">
        <span id={`${id}-t`} className="tw-sr">{title}</span>
        <span id={`${id}-r`} className="tw-sub" aria-live="polite">{shown ? describe(shown) : "\u00a0"}</span>
        {legend && (
          <span className="tw-map__legends">
            {groups?.map((g, i) => <span key={g.label} className="tw-legend__item"><i style={{ background: g.color ?? GROUP_COLORS[i % 5] }} />{g.label}</span>)}
            {values && <span className="tw-heatmap__legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`tw-heatmap__cell--${l}`} />)} More</span>}
          </span>
        )}
      </figcaption>
      {(ranked.length > 0 || markers.length > 0) && (
        <table className="tw-sr">
          <caption>{title}</caption>
          <tbody>
            {ranked.map((c) => <tr key={c}><th scope="row">{countryName(c, locale)}</th><td>{[groupOf.get(c)?.label, values?.[c] !== undefined ? format(values[c]) : ""].filter(Boolean).join(", ")}</td></tr>)}
            {markers.map((m) => <tr key={m.label}><th scope="row">{m.label}</th><td>{m.lat.toFixed(2)}, {m.lon.toFixed(2)}</td></tr>)}
          </tbody>
        </table>
      )}
    </figure>
  );
}
