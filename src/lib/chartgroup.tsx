import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button, Segmented } from "./core";
import { Icon } from "./icons";
import { DateRangePicker } from "./inputs";
import type { DateRange } from "./date";

/* ---------- Event markers ---------- */
/** A moment worth pointing out on a chart: a deploy, an incident, a price change. */
export type ChartMarker = {
  /** The point it belongs to: its name in pointLabels (e.g. "Tue" or "14:00"), or its position from 0. */
  at: string | number;
  label: string;
  tone?: "accent" | "ok" | "warn" | "bad";
};

/* ---------- Shared date range ---------- */
export type RangePresetId = "1h" | "24h" | "7d" | "30d" | "90d" | "12m" | "custom";
/** The range a ChartGroup's charts show. `preset` is null for a custom range. */
export type ChartRange = { preset: RangePresetId | null; start: Date; end: Date };
const HOUR = 36e5, DAY = 864e5;
export const CHART_RANGE_PRESETS: { id: Exclude<RangePresetId, "custom">; label: string; ms: number }[] = [
  { id: "1h", label: "1 hour", ms: HOUR }, { id: "24h", label: "24 hours", ms: DAY }, { id: "7d", label: "7 days", ms: 7 * DAY },
  { id: "30d", label: "30 days", ms: 30 * DAY }, { id: "90d", label: "90 days", ms: 90 * DAY }, { id: "12m", label: "12 months", ms: 365 * DAY },
];
/** The range a preset covers, ending now (or at `now`). */
export function rangeFromPreset(id: Exclude<RangePresetId, "custom">, now: Date | number = Date.now()): ChartRange {
  const p = CHART_RANGE_PRESETS.find((x) => x.id === id) ?? CHART_RANGE_PRESETS[2];
  const end = new Date(now);
  return { preset: p.id, start: new Date(+end - p.ms), end };
}
/** Whether a time falls inside a range, for filtering your data. */
export const inRange = (t: Date | number | string, r: Pick<ChartRange, "start" | "end">) => { const v = +new Date(t); return v >= +r.start && v <= +r.end; };

/* ---------- Group context ---------- */
type Hover = { key: string | number; index: number; source: string } | null;
type GroupCtx = {
  hover: Hover; setHover: (h: Hover) => void;
  markers: ChartMarker[];
  range: ChartRange; setRange: (r: ChartRange) => void;
  /** Sets the range from a zoom, remembering the one before so zoomOut can return to it. */
  zoomTo: (r: ChartRange) => void;
  zoomed: boolean; zoomOut: () => void;
};
const Ctx = createContext<GroupCtx | null>(null);

/**
 * Charts inside a ChartGroup work together: hovering one shows the same point on all of them,
 * `markers` appear on every chart, and one date range (RangeSelect) drives the whole group.
 * Charts match points by name (pointLabels, or labels when there is one per point), else by position.
 */
export function ChartGroup({ children, markers = [], range: rangeProp, onRangeChange, defaultRange = "7d" }: {
  children: ReactNode;
  /** Markers drawn on every chart in the group, e.g. deploys and incidents. */
  markers?: ChartMarker[];
  /** Controlled range. Leave out to let the group keep its own. */
  range?: ChartRange;
  onRangeChange?: (r: ChartRange) => void;
  defaultRange?: Exclude<RangePresetId, "custom">;
}) {
  const [hover, setHover] = useState<Hover>(null);
  const [own, setOwn] = useState<ChartRange>(() => rangeFromPreset(defaultRange));
  const range = rangeProp ?? own;
  // Ranges left behind by zooming, most recent last. Picking a range yourself starts over.
  const [stack, setStack] = useState<ChartRange[]>([]);
  const apply = useCallback((r: ChartRange) => { if (!rangeProp) setOwn(r); onRangeChange?.(r); }, [rangeProp, onRangeChange]);
  const setRange = useCallback((r: ChartRange) => { setStack([]); apply(r); }, [apply]);
  const zoomTo = useCallback((r: ChartRange) => { setStack((s) => [...s, range]); apply(r); }, [apply, range]);
  const zoomOut = useCallback(() => {
    const prev = stack[stack.length - 1];
    if (!prev) return;
    setStack((s) => s.slice(0, -1)); apply(prev);
  }, [apply, stack]);
  const zoomed = stack.length > 0;
  const value = useMemo(() => ({ hover, setHover, markers, range, setRange, zoomTo, zoomed, zoomOut }), [hover, markers, range, setRange, zoomTo, zoomed, zoomOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The surrounding ChartGroup's range and setter, for filtering data. Null outside a group. */
export function useChartGroup() {
  const g = useContext(Ctx);
  return g ? { range: g.range, setRange: g.setRange, markers: g.markers, zoomed: g.zoomed, zoomOut: g.zoomOut } : null;
}

/* Find a hovered point in another chart: by name when both have names, else by position. */
function resolve(h: NonNullable<Hover>, n: number, names?: string[]) {
  if (typeof h.key === "string" && names) { const k = names.indexOf(h.key); return k >= 0 ? k : null; }
  return h.index < n ? h.index : null;
}

/** @internal Hover index shared across a ChartGroup. `remote` is true when another chart set it. */
export function useSyncedIndex(n: number, names?: string[]) {
  const g = useContext(Ctx);
  const id = useId();
  const [local, setLocal] = useState<number | null>(null);
  const fromGroup = g?.hover && g.hover.source !== id ? resolve(g.hover, n, names) : null;
  const set = useCallback((k: number | null) => {
    setLocal(k);
    g?.setHover(k === null ? null : { key: names?.[k] ?? k, index: k, source: id });
  }, [g, names, id]);
  // The data can shrink (after a zoom) while a point is hovered: ignore an index that no longer exists.
  const here = local !== null && local < n ? local : null;
  return { i: here ?? fromGroup, set, remote: here === null && fromGroup !== null };
}

/** @internal Group markers plus a chart's own, resolved to point positions. */
export function useResolvedMarkers(own: ChartMarker[] | undefined, n: number, names?: string[]) {
  const g = useContext(Ctx);
  return useMemo(() => [...(g?.markers ?? []), ...(own ?? [])]
    .map((m) => ({ ...m, index: typeof m.at === "number" ? m.at : names?.indexOf(m.at) ?? -1 }))
    .filter((m) => m.index >= 0 && m.index < n), [g?.markers, own, n, names]);
}

/** @internal Vertical marker lines with short labels, drawn inside a chart's SVG. */
export function ChartMarkerLines({ markers, x, top, bottom, width }: {
  markers: (ChartMarker & { index: number })[]; x: (i: number) => number; top: number; bottom: number; width: number;
}) {
  return (
    <g className="tw-chart__markers">
      {markers.map((m, k) => {
        const px = x(m.index);
        const right = px > width * 0.6;
        return (
          <g key={`${m.label}-${k}`} className={`tw-chart__marker tw-chart__marker--${m.tone ?? "accent"}`}>
            <line x1={px} x2={px} y1={top} y2={bottom} />
            <path d={`M${px - 3.5},${top} h7 l-3.5,4.5 z`} className="tw-chart__flag" />
            <text x={right ? px - 6 : px + 6} y={top + 9} textAnchor={right ? "end" : "start"}>{m.label}</text>
          </g>
        );
      })}
    </g>
  );
}

/** Text added to a chart's summary so screen readers hear the markers too. */
export const describeMarkers = (ms: { label: string; index: number }[], names?: string[]) =>
  ms.length ? ` Marked: ${ms.map((m) => `${m.label} (${names?.[m.index] ?? `point ${m.index + 1}`})`).join("; ")}.` : "";

/* ---------- Range picker ---------- */
/**
 * Preset ranges (24 hours, 7 days, …) and an optional custom range, for a ChartGroup or your own state.
 * Inside a ChartGroup it reads and sets the group's range; outside, pass value and onChange.
 */
export function RangeSelect({ value, onChange, presets = ["24h", "7d", "30d", "90d"], custom = false, label = "Date range", locale }: {
  value?: ChartRange; onChange?: (r: ChartRange) => void;
  presets?: Exclude<RangePresetId, "custom">[];
  /** Adds a date range picker for any range. */
  custom?: boolean;
  label?: string; locale?: string;
}) {
  const g = useContext(Ctx);
  const range = value ?? g?.range ?? rangeFromPreset("7d");
  const set = (r: ChartRange) => { onChange?.(r); if (!value || !onChange) g?.setRange(r); };
  const items = CHART_RANGE_PRESETS.filter((p) => presets.includes(p.id)).map((p) => ({ id: p.id, label: p.label }));
  const dr: DateRange = { start: range.start, end: range.end };
  return (
    <div className="tw-rangesel" role="group" aria-label={label}>
      {/* No preset is checked while a custom range is showing. */}
      <Segmented<string> label={label} size="sm" items={items} value={range.preset && range.preset !== "custom" ? range.preset : ""}
        onChange={(v) => set(rangeFromPreset(v as Exclude<RangePresetId, "custom">))} />
      {g?.zoomed && !value && (
        <Button size="sm" variant="ghost" icon={<Icon name="zoom-out" size={14} />} onClick={g.zoomOut}>Zoom out</Button>
      )}
      {custom && (
        <span className="tw-rangesel__custom">
          <DateRangePicker label="Custom range" locale={locale} value={range.preset === null || range.preset === "custom" ? dr : { start: null, end: null }}
            placeholder="Custom" onChange={(r) => { if (r.start && r.end) set({ preset: null, start: r.start, end: new Date(+r.end + DAY - 1) }); }} />
        </span>
      )}
    </div>
  );
}

/* ---------- Drag to zoom ---------- */
/** What a zoom selected: the first and last point, and their times when the chart was given `times`. */
export type ChartZoom = { from: number; to: number; start?: Date; end?: Date };
export type ChartZoomProps = {
  /** When each point happened, one per point. Inside a ChartGroup, zooming then sets the group's range so linked charts follow. */
  times?: (Date | number | string)[];
  /** Called with the first and last point of a selection made by dragging across the chart, or Shift + arrow keys then Enter. Turns zoom on. */
  onZoom?: (zoom: ChartZoom) => void;
};

/** @internal Drag (or Shift + arrow) selection of a span of points. */
export function useBrush(n: number, { times, onZoom }: ChartZoomProps, names?: string[]) {
  const g = useContext(Ctx);
  const enabled = !!onZoom || (!!times && times.length === n && !!g);
  const [sel, setSel] = useState<{ a: number; b: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState("");
  const selRef = useRef(sel);
  selRef.current = sel;
  const nameOf = (k: number) => names?.[k] ?? `point ${k + 1}`;
  const apply = (a: number, b: number) => {
    const from = Math.min(a, b), to = Math.max(a, b);
    setSel(null);
    if (from === to) return;
    const zoom: ChartZoom = { from, to };
    if (times && times.length === n) { zoom.start = new Date(times[from]); zoom.end = new Date(times[to]); }
    if (g && zoom.start && zoom.end) g.zoomTo({ preset: null, start: zoom.start, end: zoom.end });
    onZoom?.(zoom);
    setNote(`Zoomed to ${nameOf(from)} through ${nameOf(to)}.`);
  };
  useEffect(() => {
    if (!dragging) return;
    const up = () => { setDragging(false); const s = selRef.current; if (s) apply(s.a, s.b); };
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  });
  const status = sel && !dragging ? `Selecting ${nameOf(Math.min(sel.a, sel.b))} through ${nameOf(Math.max(sel.a, sel.b))}. Press Enter to zoom, Escape to cancel.` : note;
  return {
    enabled, sel, status,
    /** Double-click: step back out of a zoom. */
    out: () => { if (g?.zoomed) { g.zoomOut(); setNote("Zoomed out."); } },
    down: (e: { button: number; preventDefault: () => void }, k: number) => {
      if (!enabled || e.button !== 0) return;
      e.preventDefault(); setNote(""); setDragging(true); setSel({ a: k, b: k });
    },
    enter: (k: number) => { if (dragging) setSel((s) => (s ? { ...s, b: k } : s)); },
    /** Handles Shift + arrows, Enter and Escape. Returns true when it used the key. */
    key: (e: KeyboardEvent, hover: number | null) => {
      if (!enabled) return false;
      if (e.shiftKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const cur = sel ?? (hover !== null ? { a: hover, b: hover } : { a: 0, b: 0 });
        const b = Math.max(0, Math.min(n - 1, cur.b + (e.key === "ArrowRight" ? 1 : -1)));
        e.preventDefault(); setNote(""); setSel({ a: cur.a, b }); return true;
      }
      if (sel && e.key === "Enter") { e.preventDefault(); apply(sel.a, sel.b); return true; }
      if (sel && e.key === "Escape") { e.preventDefault(); setSel(null); return true; }
      return false;
    },
  };
}

/** @internal The shaded span while selecting. */
export function BrushRect({ sel, cx, step, band, top, bottom }: { sel: { a: number; b: number } | null; cx: (k: number) => number; step: number; band?: boolean; top: number; bottom: number }) {
  if (!sel || sel.a === sel.b) return null;
  const lo = Math.min(sel.a, sel.b), hi = Math.max(sel.a, sel.b);
  const x1 = cx(lo) - (band ? step / 2 : 0), x2 = cx(hi) + (band ? step / 2 : 0);
  return <rect className="tw-chart__brush" x={x1} y={top} width={x2 - x1} height={bottom - top} />;
}
