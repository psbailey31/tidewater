import { useId, useMemo, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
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

/** Grid position of a latitude and longitude, for placing your own SVG on the map. */
export const mapPoint = (lat: number, lon: number) => ({
  x: ((lon + 180) / 360) * GRID_COLS,
  y: ((GRID_LAT_TOP - lat) / (GRID_LAT_TOP - GRID_LAT_BOTTOM)) * GRID_ROWS,
});

export type MapMarker = { lat: number; lon: number; label: string; tone?: "accent" | "ok" | "warn" | "bad" };

/**
 * A dot map of the world. Colour countries by value, mark places by latitude and longitude, and let people pick a country.
 * Country names follow the locale. Antarctica is left out; very small countries show as one dot.
 */
export function WorldMap({ values, markers = [], selected, onSelect, format = (v: number) => v.toLocaleString(), locale, title = "World map", legend = true }: {
  /** Number per ISO 3166-1 alpha-2 code, such as { IE: 120, US: 940 }. */
  values?: Record<string, number>;
  markers?: MapMarker[];
  selected?: string | null;
  onSelect?: (code: string) => void;
  format?: (v: number) => string;
  locale?: string;
  title?: string;
  legend?: boolean;
}) {
  const id = useId();
  const { cells, lookup } = decode();
  const [hover, setHover] = useState<string | null>(null);
  const ranked = useMemo(() => Object.entries(values ?? {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), [values]);
  const level = useMemo(() => {
    const nums = ranked.map(([, v]) => v).sort((a, b) => a - b);
    const q = (p: number) => nums[Math.floor(p * (nums.length - 1))] ?? 0;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    return (v: number | undefined) => (!v || v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4);
  }, [ranked]);

  const codeAt = (e: MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - b.left) / b.width) * GRID_COLS), r = Math.floor(((e.clientY - b.top) / b.height) * GRID_ROWS);
    return lookup[r]?.[c] ?? null;
  };
  const onKey = (e: KeyboardEvent) => {
    if (!ranked.length) return;
    const i = ranked.findIndex(([c]) => c === hover);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setHover(ranked[(i + 1) % ranked.length][0]); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setHover(ranked[(i - 1 + ranked.length) % ranked.length][0]); }
    else if ((e.key === "Enter" || e.key === " ") && hover) { e.preventDefault(); onSelect?.(hover); }
    else if (e.key === "Escape") setHover(null);
  };
  const shown = hover ?? selected ?? null;
  const readout = shown ? `${countryName(shown, locale)}${values?.[shown] !== undefined ? ` · ${format(values[shown])}` : ""}` : "\u00a0";

  return (
    <figure className="tw-map">
      <div className="tw-map__frame" tabIndex={0} role="group" aria-labelledby={`${id}-t`} aria-describedby={`${id}-r`} onKeyDown={onKey} onBlur={() => setHover(null)}>
        <svg viewBox={`0 0 ${GRID_COLS} ${GRID_ROWS}`} className={`tw-map__svg${onSelect ? " is-clickable" : ""}`} aria-hidden="true"
          onMouseMove={(e) => setHover(codeAt(e))} onMouseLeave={() => setHover(null)}
          onClick={(e) => { const c = codeAt(e); if (c && onSelect) onSelect(c); }}>
          {cells.map((d) => (
            <circle key={`${d.r}-${d.c}`} cx={d.c + 0.5} cy={d.r + 0.5} r={0.36}
              className={`tw-map__dot tw-heatmap__cell--${values ? level(values[d.code]) : 0}${d.code === shown ? " is-on" : ""}`} />
          ))}
          {markers.map((m) => {
            const p = mapPoint(m.lat, m.lon);
            return (
              <g key={`${m.label}-${m.lat}-${m.lon}`} className={`tw-map__marker tw-map__marker--${m.tone ?? "accent"}`}>
                <circle cx={p.x} cy={p.y} r={1.6} className="tw-map__ring" /><circle cx={p.x} cy={p.y} r={0.6} />
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="tw-map__foot">
        <span id={`${id}-t`} className="tw-sr">{title}</span>
        <span id={`${id}-r`} className="tw-sub" aria-live="polite">{readout}</span>
        {legend && values && <span className="tw-heatmap__legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`tw-heatmap__cell--${l}`} />)} More</span>}
      </figcaption>
      {(ranked.length > 0 || markers.length > 0) && (
        <table className="tw-sr">
          <caption>{title}</caption>
          <tbody>
            {ranked.map(([c, v]) => <tr key={c}><th scope="row">{countryName(c, locale)}</th><td>{format(v)}</td></tr>)}
            {markers.map((m) => <tr key={m.label}><th scope="row">{m.label}</th><td>{m.lat.toFixed(2)}, {m.lon.toFixed(2)}</td></tr>)}
          </tbody>
        </table>
      )}
    </figure>
  );
}
