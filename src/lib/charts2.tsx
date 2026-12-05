import { useId, useMemo, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { describeParts, describeSeries, describeSeriesGroup } from "./summary";
import { ChartLimitLines, ChartSummary, describeLimits, topOf } from "./charts";
import type { ChartLimitProps } from "./charts";
import { BrushRect, ChartMarkerLines, describeMarkers, useBrush, useResolvedMarkers, useSyncedIndex } from "./chartgroup";
import type { ChartMarker, ChartZoomProps } from "./chartgroup";
import { useTweened } from "./live";

/* Shared geometry with charts.tsx. */
const W = 480, H = 200, P = { l: 34, r: 8, t: 10, b: 22 };
const RIGHT_PAD = 36;
const ih = H - P.t - P.b;
const xAt = (i: number, n: number, r = P.r) => P.l + (i / Math.max(n - 1, 1)) * (W - P.l - r);
export const SERIES_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const tick = (v: number) => (v >= 10000 ? `${Math.round(v / 1000)}k` : v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v < 10 && !Number.isInteger(v) ? v.toFixed(1) : `${Math.round(v)}`);
const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));

export type Series = {
  label: string; data: number[]; color?: string;
  /** MultiLineChart only: "right" draws the series against its own scale on the right edge, for values in different units. */
  axis?: "left" | "right";
};

function YGrid({ max, r = P.r }: { max: number; r?: number }) {
  return (
    <g>
      {[0, 0.5, 1].map((f) => {
        const y = P.t + (1 - f) * ih;
        return (
          <g key={f}>
            <line className="tw-grid" x1={P.l} x2={W - r} y1={y} y2={y} />
            <text x={P.l - 6} y={y + 3} textAnchor="end">{tick(max * f)}</text>
          </g>
        );
      })}
    </g>
  );
}
function YAxisRight({ max }: { max: number }) {
  return (
    <g>
      {[0, 0.5, 1].map((f) => <text key={f} x={W - RIGHT_PAD + 6} y={P.t + (1 - f) * ih + 3} textAnchor="start">{tick(max * f)}</text>)}
    </g>
  );
}
function XLabels({ labels, n, band, r = P.r }: { labels?: string[]; n: number; band?: boolean; r?: number }) {
  if (!labels) return null;
  const step = (W - P.l - r) / n;
  return (
    <g>
      {labels.map((l, i) => {
        const x = band ? P.l + step * (i * (n / labels.length) + 0.5) : xAt(Math.round(i * ((n - 1) / Math.max(labels.length - 1, 1))), n, r);
        return <text key={i} x={x} y={H - 6} textAnchor={band ? "middle" : i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>{l}</text>;
      })}
    </g>
  );
}

/* Hover/keyboard readout listing every series at one point. */
function MultiFrame({ n, title, rows, pointLabels, band, summaryText, summaryVisible, markers, times, onZoom, r = P.r, children }: {
  n: number; title: string; rows: (i: number) => { label: string; value: string; color: string }[];
  pointLabels?: string[]; band?: boolean; summaryText: string | null; summaryVisible: boolean; markers?: ChartMarker[]; r?: number; children: ReactNode;
} & ChartZoomProps) {
  const { i, set: setI, remote } = useSyncedIndex(n, pointLabels);
  const marks = useResolvedMarkers(markers, n, pointLabels);
  const brush = useBrush(n, { times, onZoom }, pointLabels);
  const sid = useId();
  const step = (W - P.l - r) / (band ? n : Math.max(n - 1, 1));
  const cx = (k: number) => (band ? P.l + step * (k + 0.5) : xAt(k, n, r));
  const onKey = (e: KeyboardEvent) => {
    if (brush.key(e, i)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); setI(Math.min(n - 1, (i ?? -1) + 1)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); setI(Math.max(0, (i ?? n) - 1)); }
    else if (e.key === "Escape") setI(null);
  };
  const name = i !== null ? pointLabels?.[i] ?? `#${i + 1}` : "";
  const list = i !== null ? rows(i) : [];
  const here = i !== null ? marks.filter((m) => m.index === i) : [];
  const text = summaryText === null ? null : summaryText + describeMarkers(marks, pointLabels);
  return (
    <div className={`tw-chartwrap${brush.enabled ? " is-zoomable" : ""}`} tabIndex={0} role="group"
      aria-label={`${title}. Use left and right arrows to read values.${brush.enabled ? " Hold Shift with the arrows, then press Enter, to zoom into a range." : ""}`} aria-describedby={text ? sid : undefined}
      onKeyDown={onKey} onBlur={() => setI(null)} onMouseLeave={() => setI(null)} onDoubleClick={brush.out}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {children}
        <ChartMarkerLines markers={marks} x={cx} top={P.t} bottom={H - P.b} width={W} />
        <BrushRect sel={brush.sel} cx={cx} step={step} band={band} top={P.t} bottom={H - P.b} />
        {i !== null && <line className="tw-chart__guide" x1={cx(i)} x2={cx(i)} y1={P.t} y2={H - P.b} />}
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={cx(k) - step / 2} y={0} width={step} height={H} fill="transparent"
            onMouseEnter={() => { setI(k); brush.enter(k); }} onMouseDown={(e) => brush.down(e, k)} />
        ))}
      </svg>
      {i !== null && (
        <div className={`tw-chart-tip tw-chart-tip--multi${remote ? " is-remote" : ""}`} style={{ left: `${(cx(i) / W) * 100}%`, top: "8%" }}>
          <span>{name}</span>
          {list.map((r) => <div key={r.label} className="tw-chart-tip__row"><i style={{ background: r.color }} />{r.label}<strong className="tw-num">{r.value}</strong></div>)}
          {here.map((m) => <span key={m.label} className={`tw-chart-tip__mark tw-chart-tip__mark--${m.tone ?? "accent"}`}>{m.label}</span>)}
        </div>
      )}
      <span className="tw-sr" aria-live="polite">{i !== null && !remote ? `${name}: ${list.map((r) => `${r.label} ${r.value}`).join(", ")}${here.length ? `. ${here.map((m) => m.label).join(", ")}` : ""}` : ""}</span>
      <span className="tw-sr" aria-live="polite">{brush.status}</span>
      <ChartSummary id={sid} text={text} visible={summaryVisible} />
    </div>
  );
}

/* All series' values glide to new data together. */
function useShownSeries(series: { data: number[] }[], animate?: boolean) {
  const flat = useTweened(series.flatMap((s) => s.data), animate === false ? 0 : 450);
  let k = 0;
  return series.map((s) => { const out = flat.slice(k, k + s.data.length); k += s.data.length; return out; });
}

type Resolved = Series & { color: string; axis: "left" | "right" };

/* Colours are fixed from the full list, so hiding a series never recolours the others. */
function useSeriesToggle(series: Series[], legend?: boolean) {
  const [hidden, setHidden] = useState<string[]>([]);
  const all: Resolved[] = useMemo(() => series.map((s, k) => ({ ...s, color: s.color ?? SERIES_COLORS[k % 5], axis: s.axis ?? "left" })), [series]);
  const live = legend ? all.filter((s) => !hidden.includes(s.label)) : all;
  const toggle = (label: string) => setHidden((h) => {
    if (h.includes(label)) return h.filter((x) => x !== label);
    return all.filter((s) => !h.includes(s.label)).length <= 1 ? h : [...h, label];
  });
  return { all, live, hidden, toggle };
}

/* Click a name to hide or show that series. Hidden ones show a hollow swatch and a struck-through name. */
function SeriesLegend({ all, hidden, toggle }: { all: Resolved[]; hidden: string[]; toggle: (label: string) => void }) {
  return (
    <div className="tw-legend tw-legend--toggle" role="group" aria-label="Series. Press a name to show or hide it.">
      {all.map((s) => {
        const off = hidden.includes(s.label);
        return (
          <button key={s.label} type="button" className="tw-legend__btn" aria-pressed={!off} onClick={() => toggle(s.label)}>
            <i style={{ background: off ? "transparent" : s.color, borderColor: s.color }} />{s.label}
          </button>
        );
      })}
    </div>
  );
}

type SharedProps = {
  /** Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. */
  markers?: ChartMarker[];
  /** When the data changes, the series glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
  /** Shows a legend above the chart. Pressing a name hides or shows that series, and the scale, readout and summary follow. At least one series stays visible. */
  legend?: boolean;
} & ChartZoomProps & ChartLimitProps;

/** Several lines on one scale. Up to 5 series get distinct colours from --chart-1 … --chart-5. */
export function MultiLineChart({ series, labels, pointLabels, format = fmt, title = "Line chart", summary, markers, animate, legend, times, onZoom, thresholds }: {
  series: Series[]; labels?: string[]; pointLabels?: string[]; format?: (v: number) => string; title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
} & SharedProps) {
  const { all, live, hidden, toggle } = useSeriesToggle(series, legend);
  const n = Math.max(...series.map((s) => s.data.length), 1);
  const shown = useShownSeries(live, animate);
  const hasRight = live.some((s) => s.axis === "right");
  const R = hasRight ? RIGHT_PAD : P.r;
  const maxL = topOf(shown.filter((_, k) => live[k].axis !== "right").flat(), thresholds);
  const maxR = Math.max(...shown.filter((_, k) => live[k].axis === "right").flat(), 1);
  const y = (v: number, s: Resolved) => H - P.b - (v / (s.axis === "right" ? maxR : maxL)) * ih;
  const names = pointLabels ?? (labels?.length === n ? labels : undefined);
  const left = live.filter((s) => s.axis !== "right");
  const perPoint = (kind?: "max" | "min") => Array.from({ length: n }, (_, i) => { const vs = left.map((s) => s.data[i] ?? 0); return kind === "min" ? Math.min(...vs) : Math.max(...vs); });
  const summaryText = summary === false ? null : typeof summary === "string" ? summary
    : describeSeriesGroup(live, { name: title, format }) + describeLimits(thresholds, (t) => perPoint(t.kind), names, format);
  return (
    <>
      {legend && <SeriesLegend all={all} hidden={hidden} toggle={toggle} />}
      <MultiFrame n={n} title={title} pointLabels={names} markers={markers} times={times} onZoom={onZoom} r={R} summaryText={summaryText} summaryVisible={summary === true || typeof summary === "string"}
        rows={(i) => live.map((s) => ({ label: s.axis === "right" ? `${s.label} (right axis)` : s.label, value: format(s.data[i] ?? 0), color: s.color }))}>
        <YGrid max={maxL} r={R} />
        {hasRight && <YAxisRight max={maxR} />}
        <XLabels labels={labels} n={n} r={R} />
        <ChartLimitLines thresholds={thresholds} max={maxL} right={R} />
        {live.map((s, k) => (
          <path key={s.label} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.axis === "right" ? "6 4" : undefined}
            d={shown[k].map((v, i) => `${i ? "L" : "M"}${xAt(i, n, R).toFixed(1)},${y(v, s).toFixed(1)}`).join(" ")} />
        ))}
      </MultiFrame>
    </>
  );
}

/* One sentence for the total and one for how it splits, shared by the stacked charts. */
function stackSummary(live: Resolved[], labels: string[], title: string, generic: string, format: (v: number) => string, totals: number[]) {
  return `${describeSeries(totals, { name: title === generic ? "The total" : `${title} in total`, pointLabels: labels, format })} ${describeParts(live.map((s) => ({ label: s.label, value: s.data.reduce((a, b) => a + b, 0) })), { name: "Across the period", format })}`;
}

/** Bars split into parts, one colour per series. Good for done / retried / failed per day. */
export function StackedBarChart({ series, labels, format = fmt, title = "Stacked bar chart", summary, markers, animate, legend, times, onZoom, thresholds }: {
  series: Series[]; labels: string[]; format?: (v: number) => string; title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
} & SharedProps) {
  const { all, live, hidden, toggle } = useSeriesToggle(series, legend);
  const shown = useShownSeries(live, animate);
  const n = labels.length;
  const totals = labels.map((_, i) => live.reduce((s, x) => s + (x.data[i] ?? 0), 0));
  const summaryText = summary === false ? null : typeof summary === "string" ? summary
    : stackSummary(live, labels, title, "Stacked bar chart", format, totals) + describeLimits(thresholds, totals, labels, format);
  const max = topOf(labels.map((_, i) => shown.reduce((s, d) => s + (d[i] ?? 0), 0)), thresholds);
  const step = (W - P.l - P.r) / n, bw = step * 0.6;
  return (
    <>
      {legend && <SeriesLegend all={all} hidden={hidden} toggle={toggle} />}
      <MultiFrame n={n} title={title} pointLabels={labels} band markers={markers} times={times} onZoom={onZoom} summaryText={summaryText} summaryVisible={summary === true || typeof summary === "string"}
        rows={(i) => [...live.map((s) => ({ label: s.label, value: format(s.data[i] ?? 0), color: s.color })),
          { label: "Total", value: format(totals[i]), color: "transparent" }]}>
        <YGrid max={max} />
        <XLabels labels={labels} n={n} band />
        {labels.map((_, i) => {
          let acc = 0;
          return (
            <g key={i}>
              {live.map((s, k) => {
                const v = shown[k][i] ?? 0, h = (v / max) * ih;
                const yTop = H - P.b - ((acc + v) / max) * ih;
                acc += v;
                return h > 0 ? <rect key={s.label} x={P.l + step * i + (step - bw) / 2} y={yTop} width={bw} height={Math.max(h - 1, 0.5)} fill={s.color} /> : null;
              })}
            </g>
          );
        })}
        <ChartLimitLines thresholds={thresholds} max={max} />
      </MultiFrame>
    </>
  );
}

/** Areas stacked on top of each other, so the top edge is the total and each band is one series' share. */
export function StackedAreaChart({ series, labels, pointLabels, format = fmt, title = "Stacked area chart", summary, markers, animate, legend, times, onZoom, thresholds }: {
  series: Series[]; labels?: string[]; pointLabels?: string[]; format?: (v: number) => string; title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
} & SharedProps) {
  const { all, live, hidden, toggle } = useSeriesToggle(series, legend);
  const shown = useShownSeries(live, animate);
  const n = Math.max(...series.map((s) => s.data.length), 1);
  const names = pointLabels ?? (labels?.length === n ? labels : undefined);
  const totals = Array.from({ length: n }, (_, i) => live.reduce((s, x) => s + (x.data[i] ?? 0), 0));
  const cum = Array.from({ length: n }, (_, i) => { let a = 0; return shown.map((d) => (a += d[i] ?? 0)); });
  const max = topOf(cum.map((c) => c[c.length - 1] ?? 0), thresholds);
  const y = (v: number) => H - P.b - (v / max) * ih;
  const summaryText = summary === false ? null : typeof summary === "string" ? summary
    : stackSummary(live, names ?? totals.map((_, i) => `point ${i + 1}`), title, "Stacked area chart", format, totals) + describeLimits(thresholds, totals, names, format);
  return (
    <>
      {legend && <SeriesLegend all={all} hidden={hidden} toggle={toggle} />}
      <MultiFrame n={n} title={title} pointLabels={names} markers={markers} times={times} onZoom={onZoom} summaryText={summaryText} summaryVisible={summary === true || typeof summary === "string"}
        rows={(i) => [...live.map((s) => ({ label: s.label, value: format(s.data[i] ?? 0), color: s.color })), { label: "Total", value: format(totals[i]), color: "transparent" }]}>
        <YGrid max={max} />
        <XLabels labels={labels} n={n} />
        {live.map((s, k) => {
          const top = cum.map((c, i) => `${xAt(i, n).toFixed(1)},${y(c[k]).toFixed(1)}`);
          const base = cum.map((c, i) => `${xAt(i, n).toFixed(1)},${y(k ? c[k - 1] : 0).toFixed(1)}`).reverse();
          return <polygon key={s.label} className="tw-chart__band" points={[...top, ...base].join(" ")} fill={s.color} />;
        })}
        <ChartLimitLines thresholds={thresholds} max={max} />
      </MultiFrame>
    </>
  );
}

/* ---------- CalendarHeatmap ---------- */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** One square per day for the last `weeks` weeks, darker for higher values. Weeks start on Monday. */
export function CalendarHeatmap({ values, weeks = 26, end = new Date(), label = "Activity", format = (v: number) => `${v}`, locale }: {
  /** Keyed by "YYYY-MM-DD". */
  values: Record<string, number>; weeks?: number; end?: Date; label?: string; format?: (v: number) => string; locale?: string;
}) {
  const [hover, setHover] = useState<{ d: Date; v: number } | null>(null);
  const days = useMemo(() => {
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const offset = (last.getDay() + 6) % 7; // Monday = 0
    const start = new Date(last); start.setDate(last.getDate() - offset - (weeks - 1) * 7);
    return Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; }).filter((d) => d <= last);
  }, [end, weeks]);
  const nums = days.map((d) => values[iso(d)] ?? 0).filter((v) => v > 0).sort((a, b) => a - b);
  const q = (p: number) => nums[Math.floor(p * (nums.length - 1))] ?? 0;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (v: number) => (v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4);
  const C = 12, G = 3, top = 14, left = 22;
  const wdays = ["Mon", "", "Wed", "", "Fri", "", ""];
  return (
    <div className="tw-heatmap">
      <svg width={left + weeks * (C + G)} height={top + 7 * (C + G)} role="img" aria-label={`${label}, last ${weeks} weeks`}>
        {days.map((d, i) => {
          const w = Math.floor(i / 7), r = i % 7, v = values[iso(d)] ?? 0;
          return (
            <g key={i}>
              {r === 0 && d.getDate() <= 7 && <text x={left + w * (C + G)} y={10} className="tw-heatmap__month">{d.toLocaleDateString(locale, { month: "short" })}</text>}
              <rect x={left + w * (C + G)} y={top + r * (C + G)} width={C} height={C} rx={2} className={`tw-heatmap__cell tw-heatmap__cell--${level(v)}`}
                onMouseEnter={() => setHover({ d, v })} onMouseLeave={() => setHover(null)} />
            </g>
          );
        })}
        {wdays.map((w, r) => w && <text key={r} x={0} y={top + r * (C + G) + 10} className="tw-heatmap__month">{w}</text>)}
      </svg>
      <div className="tw-heatmap__foot">
        <span className="tw-sub" aria-live="polite">{hover ? `${hover.d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}: ${format(hover.v)}` : "\u00a0"}</span>
        <span className="tw-heatmap__legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`tw-heatmap__cell--${l}`} />)} More</span>
      </div>
    </div>
  );
}

/* ---------- Gauge ---------- */
/** Half-circle dial for one value against a limit. Turns warn and bad at the thresholds you give. */
export function Gauge({ value, max = 100, label, warnAt, badAt, format = (v: number) => `${Math.round(v)}%`, size = 180 }: {
  value: number; max?: number; label: string; warnAt?: number; badAt?: number; format?: (v: number) => string; size?: number;
}) {
  const id = useId();
  const [shown] = useTweened([value], 600);
  const f = Math.min(1, Math.max(0, shown / max));
  const tone = badAt !== undefined && value >= badAt ? "bad" : warnAt !== undefined && value >= warnAt ? "warn" : "accent";
  const r = 70, c = Math.PI * r;
  return (
    <figure className="tw-gauge" style={{ width: size }} role="meter" aria-labelledby={id} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-valuetext={format(value)}>
      <svg viewBox="0 0 180 100" width={size} aria-hidden="true">
        <path d="M20 90 A70 70 0 0 1 160 90" className="tw-gauge__track" />
        <path d="M20 90 A70 70 0 0 1 160 90" className={`tw-gauge__bar tw-gauge__bar--${tone}`} strokeDasharray={`${f * c} ${c}`} />
      </svg>
      <div className="tw-gauge__value tw-num" aria-hidden="true">{format(shown)}</div>
      <figcaption id={id} className="tw-sub">{label}</figcaption>
    </figure>
  );
}

/* ---------- Meter ---------- */
/** A value against a range with marked thresholds, such as storage or quota. Use Progress for task completion. */
export function Meter({ value, max = 100, label, warnAt, badAt, format = (v: number) => `${v} / ${max}` }: {
  value: number; max?: number; label: string; warnAt?: number; badAt?: number; format?: (v: number) => string;
}) {
  const id = useId();
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const tone = badAt !== undefined && value >= badAt ? "bad" : warnAt !== undefined && value >= warnAt ? "warn" : "ok";
  return (
    <div className="tw-field">
      <div className="tw-slider__head"><span id={id} className="tw-label">{label}</span><span className="tw-sub tw-num">{format(value)}</span></div>
      <div className="tw-meter" role="meter" aria-labelledby={id} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-valuetext={format(value)}>
        <span className={`tw-meter__bar tw-meter__bar--${tone}`} style={{ width: `${pct}%` }} />
        {[warnAt, badAt].filter((t): t is number => t !== undefined).map((t) => <i key={t} className="tw-meter__mark" style={{ left: `${(t / max) * 100}%` }} />)}
      </div>
    </div>
  );
}
