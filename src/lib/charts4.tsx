import { useId, useMemo, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { describeParts } from "./summary";
import { ChartSummary } from "./charts";
import { ChartMarkerLines, describeMarkers, useResolvedMarkers, useSyncedIndex } from "./chartgroup";
import type { ChartMarker } from "./chartgroup";
import { SERIES_COLORS } from "./charts2";
import { useTweened } from "./live";

/* Shared geometry for the XY charts in this file. */
const W = 480, H = 200, P = { l: 38, r: 10, t: 10, b: 24 };
const iw = W - P.l - P.r, ih = H - P.t - P.b;
const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));
const tick = (v: number) => (Math.abs(v) >= 10000 ? `${Math.round(v / 1000)}k` : Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k` : Number.isInteger(v) ? `${v}` : v.toFixed(1).replace(/\.0$/, ""));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pctOf = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "0%");
const minus = (s: string) => s.replace("-", "\u2212");

/** Round numbers to put axis lines on: scale(0, 87, 4) gives 0 to 100 in steps of 25. */
function niceScale(lo: number, hi: number, count = 4) {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = 0; hi = 1; }
  if (!(hi > lo)) { hi = lo + 1; }
  const raw = (hi - lo) / count, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = a; v <= b + step / 2; v += step) ticks.push(+v.toFixed(10));
  return { lo: a, hi: b, ticks };
}

/* Axes start at zero unless the data sits well away from it. */
const lowOf = (vs: number[]) => { const lo = Math.min(...vs), hi = Math.max(...vs); return lo >= 0 && lo < hi * 0.5 ? 0 : lo; };

type Tip = { x: number; y: number; title: string; rows?: { label: string; value: string; color?: string }[]; value?: string };

/* The frame every chart here shares: focus ring, arrow keys, tooltip, screen-reader readout and summary. */
function Wrap({ title, hint = "Use the arrow keys to read values.", n, i, setI, remote, tip, spoken, text, visible, move, className = "", children }: {
  title: string; hint?: string; n: number; i: number | null; setI: (k: number | null) => void; remote?: boolean;
  tip: Tip | null; spoken: string; text: string | null; visible: boolean; className?: string; children: ReactNode;
  /** Maps a key to the next index. Default: right/down step forward, left/up step back. */
  move?: (key: string, i: number | null) => number | null | undefined;
}) {
  const sid = useId();
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { setI(null); return; }
    let next: number | null | undefined;
    if (move) next = move(e.key, i);
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(n - 1, (i ?? -1) + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, (i ?? n) - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next !== undefined && next !== null) { e.preventDefault(); setI(next); }
  };
  return (
    <div className={`tw-chartwrap ${className}`} tabIndex={0} role="group" aria-label={`${title}. ${hint}`} aria-describedby={text ? sid : undefined}
      onKeyDown={onKey} onBlur={() => setI(null)} onMouseLeave={() => setI(null)}>
      {children}
      {tip && (
        <div className={`tw-chart-tip tw-chart-tip--multi${remote ? " is-remote" : ""}`} style={{ left: `${Math.min(88, Math.max(12, tip.x * 100))}%`, top: `${tip.y * 100}%` }}>
          <span>{tip.title}</span>
          {tip.value && <strong className="tw-num">{tip.value}</strong>}
          {tip.rows?.map((r) => <div key={r.label} className="tw-chart-tip__row">{r.color && <i style={{ background: r.color }} />}{r.label}<strong className="tw-num">{r.value}</strong></div>)}
        </div>
      )}
      <span className="tw-sr" aria-live="polite">{i !== null && !remote ? spoken : ""}</span>
      <ChartSummary id={sid} text={text} visible={visible} />
    </div>
  );
}

const pickSummary = (summary: boolean | string | undefined, make: () => string) => ({
  text: summary === false ? null : typeof summary === "string" ? summary : make(),
  visible: summary === true || typeof summary === "string",
});

function Axes({ x, y, xTicks, yTicks, xLabel, yLabel, fx = tick, fy = tick }: {
  x: (v: number) => number; y: (v: number) => number; xTicks?: number[]; yTicks: number[]; xLabel?: string; yLabel?: string; fx?: (v: number) => string; fy?: (v: number) => string;
}) {
  return (
    <g>
      {yTicks.map((v) => <g key={v}><line className="tw-grid" x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} /><text x={P.l - 6} y={y(v) + 3} textAnchor="end">{minus(fy(v))}</text></g>)}
      {xTicks?.map((v) => <text key={v} x={x(v)} y={H - 8} textAnchor="middle">{minus(fx(v))}</text>)}
      {xLabel && <text x={P.l + iw / 2} y={H - 0} textAnchor="middle" className="tw-chart__axis">{xLabel}</text>}
      {yLabel && <text x={4} y={P.t - 1} textAnchor="start" className="tw-chart__axis">{yLabel}</text>}
    </g>
  );
}

/* ---------- ScatterChart and BubbleChart ---------- */
export type ScatterPoint = {
  x: number; y: number;
  /** Name shown in the readout, such as a service or a city. */
  label?: string;
  /** ScatterChart only draws one shape per group. A BubbleChart uses colour. */
  group?: string;
  /** Radius follows the square root of this, so area matches the value. Required by BubbleChart. */
  size?: number;
};

type ScatterProps = {
  points: ScatterPoint[];
  /** What the x axis is, such as "Requests per second". */
  xLabel?: string;
  /** What the y axis is. */
  yLabel?: string;
  /** Formats y values in the readout and summary. */
  format?: (v: number) => string;
  /** Formats x values. */
  formatX?: (v: number) => string;
  /** Formats the bubble size in the readout. */
  formatSize?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
};

function pearson(pts: { x: number; y: number }[]) {
  const n = pts.length;
  if (n < 3) return null;
  const mx = sum(pts.map((p) => p.x)) / n, my = sum(pts.map((p) => p.y)) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const p of pts) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}

function describeScatter(pts: ScatterPoint[], o: { title: string; xLabel?: string; yLabel?: string; format: (v: number) => string; formatSize: (v: number) => string }) {
  const who = /^(scatter|bubble)( chart)?$/i.test(o.title) ? "The chart" : o.title;
  if (!pts.length) return `${who}: no data.`;
  const r = pearson(pts);
  const xn = o.xLabel ?? "x", yn = o.yLabel ?? "y";
  let rel = "";
  if (r !== null) {
    const a = Math.abs(r);
    rel = a < 0.3 ? ` There is no clear link between ${xn} and ${yn} (correlation ${r.toFixed(2)}).`
      : ` ${yn[0].toUpperCase()}${yn.slice(1)} ${r > 0 ? "tends to rise" : "tends to fall"} as ${xn} rises, a ${a < 0.6 ? "weak" : a < 0.8 ? "moderate" : "strong"} link (correlation ${r.toFixed(2)}).`;
  }
  const top = pts.reduce((a, p) => (p.y > a.y ? p : a), pts[0]);
  let text = `${who}: ${pts.length} point${pts.length === 1 ? "" : "s"}.${rel} Highest ${yn}: ${top.label ?? `at ${xn} ${fmt(top.x)}`} (${o.format(top.y)}).`;
  const sized = pts.filter((p) => p.size !== undefined);
  if (sized.length) { const big = sized.reduce((a, p) => (p.size! > a.size! ? p : a), sized[0]); text += ` Largest bubble: ${big.label ?? `at ${xn} ${fmt(big.x)}`} (${o.formatSize(big.size!)}).`; }
  const groups = [...new Set(pts.map((p) => p.group).filter(Boolean))];
  if (groups.length > 1) text += ` Groups: ${groups.join(", ")}.`;
  return text;
}

/* One shape per group so groups can be told apart without colour. */
function Shape({ k, cx, cy, r, color, hollow }: { k: number; cx: number; cy: number; r: number; color: string; hollow?: boolean }) {
  const common = { fill: hollow ? "none" : color, stroke: color, strokeWidth: hollow ? 1.8 : 1, fillOpacity: hollow ? 1 : 0.8 };
  switch (k % 4) {
    case 1: return <rect x={cx - r * 0.85} y={cy - r * 0.85} width={r * 1.7} height={r * 1.7} {...common} />;
    case 2: return <path d={`M${cx},${cy - r * 1.1} L${cx + r},${cy + r * 0.8} L${cx - r},${cy + r * 0.8} Z`} {...common} />;
    case 3: return <path d={`M${cx},${cy - r * 1.2} L${cx + r * 1.2},${cy} L${cx},${cy + r * 1.2} L${cx - r * 1.2},${cy} Z`} {...common} />;
    default: return <circle cx={cx} cy={cy} r={r} {...common} />;
  }
}

/** Each point is a pair of numbers, such as latency against request rate. Points can be grouped; each group gets its own shape and colour. */
export function ScatterChart(props: ScatterProps) {
  return <ScatterBase {...props} />;
}

/** A scatter chart where each point also has a size, drawn as a circle with area proportional to the value. */
export function BubbleChart({ points, formatSize = fmt, ...rest }: Omit<ScatterProps, "points"> & { points: (ScatterPoint & { size: number })[] }) {
  return <ScatterBase {...rest} points={points} formatSize={formatSize} bubble title={rest.title ?? "Bubble chart"} />;
}

function ScatterBase({ points, xLabel, yLabel, format = fmt, formatX = fmt, formatSize = fmt, title = "Scatter chart", summary, bubble }: ScatterProps & { bubble?: boolean }) {
  const pts = useMemo(() => [...points].sort((a, b) => a.x - b.x || a.y - b.y), [points]);
  const [i, setI] = useState<number | null>(null);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const sx = niceScale(lowOf(xs), Math.max(...xs, 1));
  const sy = niceScale(lowOf(ys), Math.max(...ys, 1));
  const x = (v: number) => P.l + ((v - sx.lo) / (sx.hi - sx.lo)) * iw;
  const y = (v: number) => H - P.b - ((v - sy.lo) / (sy.hi - sy.lo)) * ih;
  const groups = [...new Set(pts.map((p) => p.group ?? ""))];
  const maxSize = Math.max(...pts.map((p) => p.size ?? 0), 1);
  const rad = (p: ScatterPoint) => (bubble || p.size !== undefined ? 3 + Math.sqrt((p.size ?? 0) / maxSize) * 15 : 4.2);
  const colorOf = (p: ScatterPoint) => SERIES_COLORS[groups.indexOf(p.group ?? "") % 5];
  const { text, visible } = pickSummary(summary, () => describeScatter(pts, { title, xLabel, yLabel, format, formatSize }));
  const p = i !== null ? pts[i] : null;
  const name = (q: ScatterPoint) => q.label ?? `${xLabel ?? "x"} ${formatX(q.x)}`;
  const rows = (q: ScatterPoint) => [
    { label: xLabel ?? "x", value: formatX(q.x) }, { label: yLabel ?? "y", value: format(q.y) },
    ...(q.size !== undefined ? [{ label: "size", value: formatSize(q.size) }] : []),
    ...(q.group ? [{ label: "group", value: q.group }] : []),
  ];
  return (
    <Wrap title={title} n={pts.length} i={i} setI={setI} text={text} visible={visible}
      tip={p ? { x: x(p.x) / W, y: Math.max(0.05, (y(p.y) - rad(p) - 6) / H), title: name(p), rows: rows(p) } : null}
      spoken={p ? `${name(p)}: ${rows(p).map((r) => `${r.label} ${r.value}`).join(", ")}` : ""}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <Axes x={x} y={y} xTicks={sx.ticks} yTicks={sy.ticks} xLabel={xLabel} yLabel={yLabel} fx={formatX === fmt ? tick : formatX} fy={format === fmt ? tick : format} />
        {pts.map((q, k) => (
          <g key={k} className={k === i ? "tw-scatter__pt is-on" : "tw-scatter__pt"}>
            {bubble || q.size !== undefined
              ? <circle cx={x(q.x)} cy={y(q.y)} r={rad(q)} fill={colorOf(q)} fillOpacity={0.45} stroke={colorOf(q)} strokeWidth={1.5} />
              : <Shape k={groups.indexOf(q.group ?? "")} cx={x(q.x)} cy={y(q.y)} r={rad(q)} color={colorOf(q)} />}
            <circle cx={x(q.x)} cy={y(q.y)} r={Math.max(rad(q), 9)} fill="transparent" onMouseEnter={() => setI(k)} />
          </g>
        ))}
        {p && <circle className="tw-chart__dot" cx={x(p.x)} cy={y(p.y)} r={rad(p) + 3} />}
      </svg>
      {groups.length > 1 && groups[0] !== "" && (
        <div className="tw-legend" aria-hidden="true">
          {groups.map((g, k) => <span key={g} className="tw-legend__item"><svg width="14" height="14" viewBox="0 0 14 14"><Shape k={bubble ? 0 : k} cx={7} cy={7} r={4} color={SERIES_COLORS[k % 5]} /></svg>{g}</span>)}
        </div>
      )}
    </Wrap>
  );
}

/* ---------- Histogram ---------- */
/** Counts how many values fall in each range, so you can see the shape of a spread such as response times. */
export function Histogram({ values, bins, format = fmt, unit, title = "Histogram", summary, animate }: {
  /** The raw values. The chart does the counting. */
  values: number[];
  /** A number of bins to aim for (the edges are rounded to tidy numbers), or exact edges such as [0, 100, 250, 500]. Default is about the square root of the count. */
  bins?: number | number[];
  /** Formats the range edges and the summary. */
  format?: (v: number) => string;
  /** What the values measure, such as "ms". Shown under the axis. */
  unit?: string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
  /** When values change, the bars glide to the new counts. On by default; off with reduced motion. */
  animate?: boolean;
}) {
  const clean = useMemo(() => values.filter(Number.isFinite), [values]);
  const edges = useMemo(() => {
    if (Array.isArray(bins)) return [...bins].sort((a, b) => a - b);
    const lo = Math.min(...clean), hi = Math.max(...clean);
    return niceScale(lo, hi, bins ?? Math.min(20, Math.max(5, Math.round(Math.sqrt(clean.length))))).ticks;
  }, [clean, bins]);
  const nb = Math.max(edges.length - 1, 1);
  const counts = useMemo(() => {
    const c = Array(nb).fill(0) as number[];
    for (const v of clean) {
      if (v < edges[0] || v > edges[nb]) continue;
      let k = nb - 1;
      for (let j = 0; j < nb; j++) if (v < edges[j + 1]) { k = j; break; }
      c[k]++;
    }
    return c;
  }, [clean, edges, nb]);
  const shown = useTweened(counts, animate === false ? 0 : 450);
  const [i, setI] = useState<number | null>(null);
  const sy = niceScale(0, Math.max(...shown, 1), 3);
  const y = (v: number) => H - P.b - (v / sy.hi) * ih;
  const step = iw / nb;
  const total = sum(counts);
  const range = (k: number) => `${format(edges[k])} to ${format(edges[k + 1])}${unit ? ` ${unit}` : ""}`;
  const { text, visible } = pickSummary(summary, () => {
    const who = /^histogram$/i.test(title) ? "The values" : title;
    if (!clean.length) return `${who}: no data.`;
    const s = [...clean].sort((a, b) => a - b), med = s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2, mean = sum(s) / s.length;
    const top = counts.indexOf(Math.max(...counts));
    const skew = (mean - med) / ((s[s.length - 1] - s[0]) || 1);
    return `${who}: ${total.toLocaleString()} values from ${format(s[0])} to ${format(s[s.length - 1])}${unit ? ` ${unit}` : ""}. Median ${format(med)}, mean ${format(mean)}. The most common range is ${range(top)} with ${counts[top].toLocaleString()} (${pctOf(counts[top], total)}).${skew > 0.05 ? " A tail of high values pulls the mean above the median." : skew < -0.05 ? " A tail of low values pulls the mean below the median." : ""}`;
  });
  const lbl = Math.ceil(edges.length / 7);
  return (
    <Wrap title={title} n={nb} i={i} setI={setI} text={text} visible={visible}
      tip={i !== null ? { x: (P.l + step * (i + 0.5)) / W, y: Math.max(0.05, (y(shown[i] ?? 0) - 8) / H), title: range(i), value: `${counts[i].toLocaleString()} (${pctOf(counts[i], total)})` } : null}
      spoken={i !== null ? `${range(i)}: ${counts[i]} values, ${pctOf(counts[i], total)}` : ""}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {sy.ticks.map((v) => <g key={v}><line className="tw-grid" x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} /><text x={P.l - 6} y={y(v) + 3} textAnchor="end">{tick(v)}</text></g>)}
        {counts.map((_, k) => (
          <g key={k}>
            <rect className={`tw-hist__bar${k === i ? " is-on" : ""}`} x={P.l + step * k + 0.5} y={y(shown[k] ?? 0)} width={Math.max(step - 1, 0.5)} height={Math.max(H - P.b - y(shown[k] ?? 0), 0)} rx={1.5} />
            <rect x={P.l + step * k} y={0} width={step} height={H} fill="transparent" onMouseEnter={() => setI(k)} />
          </g>
        ))}
        {edges.map((e, k) => (k % lbl === 0 ? <text key={k} x={P.l + step * k} y={H - 10} textAnchor="middle">{format(e)}</text> : null))}
        {unit && <text x={W - P.r} y={H - 0} textAnchor="end" className="tw-chart__axis">{unit}</text>}
      </svg>
    </Wrap>
  );
}

/* ---------- WaterfallChart ---------- */
export type WaterfallStep = {
  label: string;
  /** The change for this step, positive or negative. For a total, leave it out so the bar shows the running total. */
  value?: number;
  /** "total" draws a bar from zero up to the running total. Put one first to set a starting level (with a value), or last for the result. */
  kind?: "delta" | "total";
};

/** Steps that add to and subtract from a running total, such as revenue to profit or how a metric changed between two periods. */
export function WaterfallChart({ steps, format = fmt, title = "Waterfall chart", summary, animate }: {
  steps: WaterfallStep[];
  /** Formats values in the axis, readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
  /** When values change, the bars glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
}) {
  const bars = useMemo(() => {
    let run = 0;
    return steps.map((s, k) => {
      if (s.kind === "total") { if (k === 0 && s.value !== undefined) run = s.value; return { s, from: 0, to: run, delta: run, total: true, level: run }; }
      const from = run; run += s.value ?? 0;
      return { s, from, to: run, delta: s.value ?? 0, total: false, level: run };
    });
  }, [steps]);
  const flat = useTweened(bars.flatMap((b) => [b.from, b.to]), animate === false ? 0 : 450);
  const [i, setI] = useState<number | null>(null);
  const n = bars.length;
  const levels = flat;
  const sy = niceScale(Math.min(0, ...levels), Math.max(0, ...levels), 4);
  const y = (v: number) => H - P.b - ((v - sy.lo) / (sy.hi - sy.lo)) * ih;
  const step = iw / n, bw = Math.min(step * 0.62, 44);
  const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "\u2212" : ""}${format(Math.abs(v))}`;
  const { text, visible } = pickSummary(summary, () => {
    const who = /^waterfall( chart)?$/i.test(title) ? "The total" : title;
    if (!bars.length) return `${who}: no data.`;
    const deltas = bars.filter((b) => !b.total && b.delta !== 0);
    const start = bars[0].total ? bars[0].level : 0, end = bars[n - 1].level;
    const up = deltas.filter((b) => b.delta > 0).sort((a, b) => b.delta - a.delta)[0], down = deltas.filter((b) => b.delta < 0).sort((a, b) => a.delta - b.delta)[0];
    return `${who} ${end >= start ? "went up" : "went down"} from ${format(start)} to ${format(end)} (${signed(end - start)}).${up ? ` Biggest increase: ${up.s.label} (${signed(up.delta)}).` : ""}${down ? ` Biggest decrease: ${down.s.label} (${signed(down.delta)}).` : ""}`;
  });
  const b = i !== null ? bars[i] : null;
  return (
    <Wrap title={title} n={n} i={i} setI={setI} text={text} visible={visible}
      tip={b ? { x: (P.l + step * (i! + 0.5)) / W, y: Math.max(0.05, (y(Math.max(flat[i! * 2], flat[i! * 2 + 1])) - 24) / H), title: b.s.label, rows: [{ label: b.total ? "Total" : "Change", value: b.total ? format(b.level) : signed(b.delta) }, ...(b.total ? [] : [{ label: "Running total", value: format(b.level) }])] } : null}
      spoken={b ? `${b.s.label}: ${b.total ? `total ${format(b.level)}` : `${signed(b.delta)}, running total ${format(b.level)}`}` : ""}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {sy.ticks.map((v) => <g key={v}><line className={v === 0 ? "tw-chart__zero" : "tw-grid"} x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} /><text x={P.l - 6} y={y(v) + 3} textAnchor="end">{minus(tick(v))}</text></g>)}
        {bars.map((q, k) => {
          const a = flat[k * 2], c = flat[k * 2 + 1], cx = P.l + step * (k + 0.5);
          const top = Math.min(y(a), y(c)), h = Math.max(Math.abs(y(a) - y(c)), 1.5);
          const tone = q.total ? "total" : q.delta >= 0 ? "up" : "down";
          return (
            <g key={k}>
              {k < n - 1 && <line className="tw-water__link" x1={cx + bw / 2} x2={cx + step - bw / 2} y1={y(c)} y2={y(c)} />}
              <rect className={`tw-water__bar tw-water__bar--${tone}${k === i ? " is-on" : ""}`} x={cx - bw / 2} y={top} width={bw} height={h} rx={2} />
              <text className="tw-water__val" x={cx} y={(q.delta >= 0 || q.total ? top : top + h) + (q.delta >= 0 || q.total ? -4 : 11)} textAnchor="middle">{q.total ? format(q.level) : signed(q.delta)}</text>
              <text x={cx} y={H - 8} textAnchor="middle">{q.s.label.length > Math.max(6, step / 6) ? `${q.s.label.slice(0, Math.max(5, Math.floor(step / 6)))}…` : q.s.label}</text>
              <rect x={cx - step / 2} y={0} width={step} height={H} fill="transparent" onMouseEnter={() => setI(k)} />
            </g>
          );
        })}
      </svg>
    </Wrap>
  );
}

/* ---------- HeatGrid ---------- */
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) => `${h}`);

/**
 * A grid of cells, darker for higher values. With 7 rows and 24 columns it reads as weekday by hour (Monday first),
 * which shows when traffic, failures or support requests cluster.
 */
export function HeatGrid({ values, rows, columns, format = fmt, title = "Heat grid", summary }: {
  /** One array per row, one number per column: values[row][column]. */
  values: number[][];
  /** Row names. With 7 rows, the default is Mon to Sun. */
  rows?: string[];
  /** Column names. With 24 columns, the default is the hours 0 to 23. */
  columns?: string[];
  /** Formats values in the readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
}) {
  const nr = values.length, nc = Math.max(...values.map((r) => r.length), 1);
  const rn = rows ?? (nr === 7 ? WEEKDAYS : values.map((_, r) => `Row ${r + 1}`));
  const cn = columns ?? (nc === 24 ? HOURS : Array.from({ length: nc }, (_, c) => `${c + 1}`));
  const [i, setI] = useState<number | null>(null);
  const flat = values.flatMap((r) => Array.from({ length: nc }, (_, c) => r[c] ?? 0));
  const pos = flat.filter((v) => v > 0).sort((a, b) => a - b);
  const q = (p: number) => pos[Math.floor(p * (pos.length - 1))] ?? 0;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (v: number) => (v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4);
  const L = 34, T = 16, cw = (W - L - 2) / nc, ch = Math.min(20, Math.max(12, cw)), HH = T + nr * ch + 2;
  const at = (k: number) => `${rn[Math.floor(k / nc)]} ${cn[k % nc]}${nc === 24 && !columns ? ":00" : ""}`;
  const { text, visible } = pickSummary(summary, () => {
    const who = /^heat grid$/i.test(title) ? "The grid" : title;
    if (!flat.length || !flat.some((v) => v > 0)) return `${who}: no activity.`;
    const hi = flat.indexOf(Math.max(...flat)), lo = flat.indexOf(Math.min(...flat));
    const rowSum = values.map((r) => sum(r)), colSum = cn.map((_, c) => sum(values.map((r) => r[c] ?? 0)));
    return `${who}: highest at ${at(hi)} (${format(flat[hi])}), lowest at ${at(lo)} (${format(flat[lo])}). Busiest row: ${rn[rowSum.indexOf(Math.max(...rowSum))]}. Busiest column: ${cn[colSum.indexOf(Math.max(...colSum))]}.`;
  });
  const move = (key: string, k: number | null) => {
    if (key === "Home") return 0;
    if (key === "End") return flat.length - 1;
    if (k === null) return key.startsWith("Arrow") ? 0 : undefined;
    if (key === "ArrowRight") return Math.min(flat.length - 1, k + 1);
    if (key === "ArrowLeft") return Math.max(0, k - 1);
    if (key === "ArrowDown") return Math.min(flat.length - 1, k + nc);
    if (key === "ArrowUp") return Math.max(0, k - nc);
    if (key === "Home") return 0;
    if (key === "End") return flat.length - 1;
    return undefined;
  };
  return (
    <Wrap title={title} hint="Use the arrow keys to move between cells." n={flat.length} i={i} setI={setI} text={text} visible={visible} move={move}
      tip={i !== null ? { x: (L + ((i % nc) + 0.5) * cw) / W, y: Math.max(0.04, (T + Math.floor(i / nc) * ch - 6) / HH), title: at(i), value: format(flat[i]) } : null}
      spoken={i !== null ? `${at(i)}: ${format(flat[i])}` : ""}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${HH}`} aria-hidden="true">
        {cn.map((c, k) => (k % Math.ceil(nc / 12) === 0 ? <text key={k} x={L + (k + 0.5) * cw} y={10} textAnchor="middle">{c}</text> : null))}
        {rn.map((r, k) => <text key={k} x={L - 6} y={T + k * ch + ch / 2 + 3} textAnchor="end">{r}</text>)}
        {flat.map((v, k) => (
          <rect key={k} className={`tw-heatmap__cell tw-heatmap__cell--${level(v)}${k === i ? " is-on" : ""}`} x={L + (k % nc) * cw + 1} y={T + Math.floor(k / nc) * ch + 1} width={Math.max(cw - 2, 1)} height={ch - 2} rx={2}
            onMouseEnter={() => setI(k)} />
        ))}
      </svg>
      <div className="tw-heatmap__foot"><span /><span className="tw-heatmap__legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`tw-heatmap__cell--${l}`} />)} More</span></div>
    </Wrap>
  );
}

/* ---------- RadarChart ---------- */
const DASHES = [undefined, "7 4", "2 3", "10 3 2 3", "1 0"];

/** Several measures on one shape, one spoke each, for comparing profiles such as two services or two releases. Works for 3 to about 8 measures. */
export function RadarChart({ axes, series, max, format = fmt, title = "Radar chart", summary, animate }: {
  /** Names of the measures, one per spoke. */
  axes: string[];
  /** One shape per entry, with one value per axis. Up to 5 get distinct colours and line styles. */
  series: { label: string; data: number[]; color?: string }[];
  /** Value at the outer ring. Default: the largest value, rounded up. */
  max?: number;
  /** Formats values in the readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
  /** When values change, the shapes glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
}) {
  const m = axes.length;
  const top = max ?? niceScale(0, Math.max(...series.flatMap((s) => s.data), 1), 4).hi;
  const flat = useTweened(series.flatMap((s) => axes.map((_, k) => s.data[k] ?? 0)), animate === false ? 0 : 450);
  const [i, setI] = useState<number | null>(null);
  const VW = 340, VH = 250, cx = VW / 2, cy = 126, R = 88;
  const ang = (k: number) => (-90 + (k * 360) / m) * (Math.PI / 180);
  const pt = (k: number, v: number) => [cx + Math.cos(ang(k)) * R * Math.min(v / top, 1), cy + Math.sin(ang(k)) * R * Math.min(v / top, 1)] as const;
  const colors = series.map((s, k) => s.color ?? SERIES_COLORS[k % 5]);
  const { text, visible } = pickSummary(summary, () => {
    const who = /^radar( chart)?$/i.test(title) ? "The shape" : title;
    if (!series.length || m < 3) return `${who}: not enough data.`;
    const parts = series.map((s) => {
      const d = axes.map((_, k) => s.data[k] ?? 0), hi = d.indexOf(Math.max(...d)), lo = d.indexOf(Math.min(...d));
      return `${s.label} is strongest on ${axes[hi]} (${format(d[hi])}) and weakest on ${axes[lo]} (${format(d[lo])})`;
    });
    let gap = "";
    if (series.length > 1) {
      const diffs = axes.map((_, k) => (series[0].data[k] ?? 0) - (series[1].data[k] ?? 0));
      const k = diffs.reduce((a, d, j) => (Math.abs(d) > Math.abs(diffs[a]) ? j : a), 0);
      if (diffs[k]) gap = ` The widest gap between ${series[0].label} and ${series[1].label} is on ${axes[k]} (${format(Math.abs(diffs[k]))}).`;
    }
    return `${who}: ${parts.join("; ")}.${gap}`;
  });
  const rows = (k: number) => series.map((s, j) => ({ label: s.label, value: format(s.data[k] ?? 0), color: colors[j] }));
  const labelPos = (k: number) => { const a = ang(k); return { x: cx + Math.cos(a) * (R + 12), y: cy + Math.sin(a) * (R + 12) + 3, anchor: Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end" } as const; };
  return (
    <Wrap title={title} hint="Use the arrow keys to move between measures." n={m} i={i} setI={setI} text={text} visible={visible}
      tip={i !== null ? { x: (cx + Math.cos(ang(i)) * R * 0.5) / VW, y: Math.max(0.04, (cy + Math.sin(ang(i)) * R * 0.5) / VH), title: axes[i], rows: rows(i) } : null}
      spoken={i !== null ? `${axes[i]}: ${rows(i).map((r) => `${r.label} ${r.value}`).join(", ")}` : ""}>
      <svg className="tw-chart tw-radar" viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
        {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} className="tw-radar__ring" points={axes.map((_, k) => pt(k, top * f).join(",")).join(" ")} />)}
        {axes.map((_, k) => <line key={k} className={`tw-radar__spoke${k === i ? " is-on" : ""}`} x1={cx} y1={cy} x2={pt(k, top)[0]} y2={pt(k, top)[1]} />)}
        {[0.5, 1].map((f) => <text key={f} x={cx + 3} y={cy - R * f + 11}>{tick(top * f)}</text>)}
        {series.map((s, j) => {
          const d = axes.map((_, k) => flat[j * m + k]);
          return (
            <g key={s.label}>
              <polygon points={d.map((v, k) => pt(k, v).join(",")).join(" ")} fill={colors[j]} fillOpacity={0.14} stroke={colors[j]} strokeWidth={2} strokeLinejoin="round" strokeDasharray={DASHES[j % 5]} />
              {d.map((v, k) => <circle key={k} cx={pt(k, v)[0]} cy={pt(k, v)[1]} r={k === i ? 4 : 2.5} fill={colors[j]} />)}
            </g>
          );
        })}
        {axes.map((a, k) => { const l = labelPos(k); return <text key={a} x={l.x} y={l.y} textAnchor={l.anchor} className={k === i ? "tw-radar__label is-on" : "tw-radar__label"}>{a}</text>; })}
        {axes.map((_, k) => <circle key={k} cx={pt(k, top)[0]} cy={pt(k, top)[1]} r={16} fill="transparent" onMouseEnter={() => setI(k)} />)}
      </svg>
      {series.length > 1 && (
        <div className="tw-legend" aria-hidden="true">
          {series.map((s, j) => <span key={s.label} className="tw-legend__item"><svg width="22" height="8"><line x1="0" x2="22" y1="4" y2="4" stroke={colors[j]} strokeWidth="2" strokeDasharray={DASHES[j % 5]} /></svg>{s.label}</span>)}
        </div>
      )}
    </Wrap>
  );
}

/* ---------- BulletChart ---------- */
export type BulletRow = {
  label: string;
  /** The measured value. */
  value: number;
  /** The goal, drawn as a tick. */
  target?: number;
  /** Upper edges of the background bands, lowest first, such as [60, 80, 100] for poor, fair and good. */
  ranges?: number[];
  /** End of the scale for this row. Default: the last range, or a little above the larger of value and target. */
  max?: number;
};

/** One value per row against a target and shaded bands, in the space of a progress bar. Good for KPIs and quotas. */
export function BulletChart({ rows, format = fmt, title = "Bullet chart", summary, animate }: {
  rows: BulletRow[];
  /** Formats values in the readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
  /** When values change, the bars glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
}) {
  const [i, setI] = useState<number | null>(null);
  const shown = useTweened(rows.map((r) => r.value), animate === false ? 0 : 450);
  const sid = useId();
  const top = (r: BulletRow) => r.max ?? r.ranges?.[r.ranges.length - 1] ?? (Math.max(r.value, r.target ?? 0) * 1.15 || 1);
  const verdict = (r: BulletRow) => (r.target === undefined ? "" : r.value >= r.target ? `${format(r.value - r.target)} over target` : `${format(r.target - r.value)} below target`);
  const { text, visible } = pickSummary(summary, () => {
    const who = /^bullet( chart)?$/i.test(title) ? "Rows" : title;
    const withT = rows.filter((r) => r.target !== undefined);
    if (!withT.length) return `${who}: ${rows.length} measures, none with a target.`;
    const met = withT.filter((r) => r.value >= r.target!);
    const worst = [...withT].sort((a, b) => a.value / a.target! - b.value / b.target!)[0];
    return `${who}: ${met.length} of ${withT.length} reached their target.${worst.value < worst.target! ? ` Furthest behind: ${worst.label} at ${format(worst.value)} of ${format(worst.target!)} (${pctOf(worst.value, worst.target!)}).` : ""}`;
  });
  const r = i !== null ? rows[i] : null;
  const sentence = (q: BulletRow) => `${q.label}: ${format(q.value)}${q.target !== undefined ? `, target ${format(q.target)}, ${verdict(q)}` : ""}`;
  return (
    <figure className="tw-bullet" role="group" aria-label={title} aria-describedby={text ? sid : undefined} onMouseLeave={() => setI(null)}>
      <ul className="tw-bullet__list">
        {rows.map((q, k) => {
          const t = top(q), f = (v: number) => `${Math.min(100, Math.max(0, (v / t) * 100))}%`;
          const edges = q.ranges ?? [];
          return (
            <li key={q.label} className={`tw-bullet__row${k === i ? " is-on" : ""}`} tabIndex={0} aria-label={sentence(q)} onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onBlur={() => setI(null)}>
              <span className="tw-bullet__label">{q.label}</span>
              <span className="tw-bullet__track" aria-hidden="true">
                {[...edges].reverse().map((e, j) => <i key={j} className={`tw-bullet__band tw-bullet__band--${edges.length - 1 - j}`} style={{ width: f(e) }} />)}
                <i className="tw-bullet__bar" style={{ width: f(shown[k] ?? q.value) }} />
                {q.target !== undefined && <i className="tw-bullet__target" style={{ left: f(q.target) }} />}
              </span>
              <span className="tw-bullet__value tw-num">{format(q.value)}</span>
              <span className="tw-bullet__note tw-sub">{verdict(q)}</span>
            </li>
          );
        })}
      </ul>
      <figcaption className="tw-sub" aria-live="polite">{r ? sentence(r) : "\u00a0"}</figcaption>
      <ChartSummary id={sid} text={text} visible={visible} />
    </figure>
  );
}

/* ---------- Treemap ---------- */
type Box = { x: number; y: number; w: number; h: number };

/* Squarified layout: rows of tiles chosen so each is as close to square as it can be. Values must be sorted, largest first. */
function squarify(vals: number[], box: Box): Box[] {
  const total = sum(vals);
  const out: Box[] = [];
  if (!total) return vals.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
  const areas = vals.map((v) => (v / total) * box.w * box.h);
  let { x, y, w, h } = box;
  let row: number[] = [];
  const worst = (rowAreas: number[], side: number) => { const s = sum(rowAreas); return Math.max((side * side * Math.max(...rowAreas)) / (s * s), (s * s) / (side * side * Math.min(...rowAreas))); };
  const flush = () => {
    if (!row.length) return;
    const s = sum(row.map((k) => areas[k]));
    if (w >= h) { const colW = s / h; let cy = y; for (const k of row) { const rh = areas[k] / colW; out[k] = { x, y: cy, w: colW, h: rh }; cy += rh; } x += colW; w -= colW; }
    else { const rowH = s / w; let cx = x; for (const k of row) { const rw = areas[k] / rowH; out[k] = { x: cx, y, w: rw, h: rowH }; cx += rw; } y += rowH; h -= rowH; }
    row = [];
  };
  for (let k = 0; k < areas.length; k++) {
    const side = Math.min(w, h);
    if (row.length && worst([...row.map((j) => areas[j]), areas[k]], side) > worst(row.map((j) => areas[j]), side)) flush();
    row.push(k);
  }
  flush();
  return out;
}

/** Rectangles sized by value, packed into one block. Shows which few items make up most of a total, such as cost per service or storage per team. */
export function Treemap({ items, format = fmt, title = "Treemap", height = 260, summary }: {
  /** Items with a positive value. Zero and negative values are left out. Give `group` to colour related tiles alike. */
  items: { label: string; value: number; group?: string }[];
  /** Formats values in the readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Height in pixels. The width fills the space. */
  height?: number;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
}) {
  const sorted = useMemo(() => items.filter((t) => t.value > 0).sort((a, b) => b.value - a.value), [items]);
  const total = sum(sorted.map((t) => t.value));
  const boxes = useMemo(() => squarify(sorted.map((t) => t.value), { x: 0, y: 0, w: 100, h: 100 }), [sorted]);
  const groups = [...new Set(sorted.map((t) => t.group ?? ""))];
  const [i, setI] = useState<number | null>(null);
  const sid = useId();
  const { text, visible } = pickSummary(summary, () => {
    const who = /^treemap$/i.test(title) ? "The total" : title;
    if (!sorted.length) return `${who}: nothing to show.`;
    let t = describeParts(sorted, { name: `${who} across ${sorted.length} items`, format });
    const top3 = sum(sorted.slice(0, 3).map((s) => s.value));
    if (sorted.length > 4) t += ` The top 3 make up ${pctOf(top3, total)}.`;
    if (groups.length > 1) {
      const gs = groups.map((g) => ({ label: g, value: sum(sorted.filter((s) => (s.group ?? "") === g).map((s) => s.value)) })).sort((a, b) => b.value - a.value);
      t += ` Largest group: ${gs[0].label} (${pctOf(gs[0].value, total)}).`;
    }
    return t;
  });
  const sentence = (t: { label: string; value: number; group?: string }) => `${t.label}: ${format(t.value)}, ${pctOf(t.value, total)} of the total${t.group ? ` (${t.group})` : ""}`;
  return (
    <figure className="tw-treemap" role="group" aria-label={title} aria-describedby={text ? sid : undefined} onMouseLeave={() => setI(null)}>
      <ul className="tw-treemap__area" style={{ height }}>
        {sorted.map((t, k) => {
          const b = boxes[k], c = groups.indexOf(t.group ?? "") % 5;
          return (
            <li key={t.label} tabIndex={0} aria-label={sentence(t)} className={`tw-treemap__tile${k === i ? " is-on" : ""}`}
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, ["--tile" as string]: `var(--chart-${c + 1})` }}
              onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onBlur={() => setI(null)}>
              <span className="tw-treemap__in" aria-hidden="true">
                {b.w * 4.8 > 9 && (b.h * height) / 100 > 26 && <><b>{t.label}</b>{(b.h * height) / 100 > 42 && <span className="tw-num">{format(t.value)}</span>}</>}
              </span>
            </li>
          );
        })}
      </ul>
      <figcaption className="tw-sub" aria-live="polite">{i !== null ? sentence(sorted[i]) : "\u00a0"}</figcaption>
      {groups.length > 1 && groups[0] !== "" && <div className="tw-legend" aria-hidden="true">{groups.map((g, k) => <span key={g} className="tw-legend__item"><i style={{ background: SERIES_COLORS[k % 5] }} />{g}</span>)}</div>}
      <ChartSummary id={sid} text={text} visible={visible} />
    </figure>
  );
}

/* ---------- CandlestickChart ---------- */
export type Candle = { label: string; open: number; high: number; low: number; close: number };

/** Open, high, low and close for each period. A hollow body means the close was above the open; a filled body means it was below. */
export function CandlestickChart({ data, format = fmt, title = "Candlestick chart", summary, markers, animate }: {
  data: Candle[];
  /** Formats prices in the axis, readout and summary. */
  format?: (v: number) => string;
  title?: string;
  /** Plain-English description from the data. Screen readers always get it; true shows it, a string replaces it, false turns it off. */
  summary?: boolean | string;
  /** Moments to point out, such as releases: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. */
  markers?: ChartMarker[];
  /** When values change, the candles glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
}) {
  const n = data.length;
  const names = useMemo(() => data.map((d) => d.label), [data]);
  const { i, set: setI, remote } = useSyncedIndex(n, names);
  const marks = useResolvedMarkers(markers, n, names);
  const flat = useTweened(data.flatMap((d) => [d.open, d.high, d.low, d.close]), animate === false ? 0 : 450);
  const sy = niceScale(Math.min(...flat), Math.max(...flat), 4);
  const y = (v: number) => H - P.b - ((v - sy.lo) / (sy.hi - sy.lo)) * ih;
  const step = iw / Math.max(n, 1), bw = Math.min(step * 0.6, 18);
  const cx = (k: number) => P.l + step * (k + 0.5);
  const { text, visible } = pickSummary(summary, () => {
    const who = /^candlestick( chart)?$/i.test(title) ? "The price" : title;
    if (!n) return `${who}: no data.`;
    const first = data[0], last = data[n - 1];
    const hi = data.reduce((a, d, k) => (d.high > data[a].high ? k : a), 0), lo = data.reduce((a, d, k) => (d.low < data[a].low ? k : a), 0);
    const ch = first.open ? (last.close - first.open) / first.open : 0;
    const up = data.filter((d) => d.close >= d.open).length;
    return `${who} ${last.close >= first.open ? "rose" : "fell"} ${Math.abs(ch * 100) >= 10 ? Math.round(Math.abs(ch * 100)) : Math.abs(ch * 100).toFixed(1)}% from ${format(first.open)} to ${format(last.close)}. Highest ${format(data[hi].high)} on ${data[hi].label}, lowest ${format(data[lo].low)} on ${data[lo].label}. ${up} up and ${n - up} down periods.${describeMarkers(marks, names)}`;
  });
  const d = i !== null ? data[i] : null;
  const here = i !== null ? marks.filter((m) => m.index === i) : [];
  const delta = d ? d.close - d.open : 0;
  return (
    <Wrap title={title} n={n} i={i} setI={setI} remote={remote} text={text} visible={visible}
      tip={d ? { x: cx(i!) / W, y: Math.max(0.04, (y(d.high) - 6) / H), title: d.label, rows: [
        { label: "Open", value: format(d.open) }, { label: "High", value: format(d.high) }, { label: "Low", value: format(d.low) }, { label: "Close", value: format(d.close) },
        { label: delta >= 0 ? "Up" : "Down", value: `${delta >= 0 ? "+" : "\u2212"}${format(Math.abs(delta))}` }, ...here.map((m) => ({ label: m.label, value: "" })),
      ] } : null}
      spoken={d ? `${d.label}: open ${format(d.open)}, high ${format(d.high)}, low ${format(d.low)}, close ${format(d.close)}, ${delta >= 0 ? "up" : "down"} ${format(Math.abs(delta))}${here.length ? `. ${here.map((m) => m.label).join(", ")}` : ""}` : ""}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {sy.ticks.map((v) => <g key={v}><line className="tw-grid" x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} /><text x={P.l - 6} y={y(v) + 3} textAnchor="end">{tick(v)}</text></g>)}
        {data.map((c, k) => {
          const [o, h, l, cl] = flat.slice(k * 4, k * 4 + 4), up = cl >= o;
          return (
            <g key={k} className={`tw-candle tw-candle--${up ? "up" : "down"}${k === i ? " is-on" : ""}`}>
              <line x1={cx(k)} x2={cx(k)} y1={y(h)} y2={y(l)} />
              <rect x={cx(k) - bw / 2} y={Math.min(y(o), y(cl))} width={bw} height={Math.max(Math.abs(y(o) - y(cl)), 1.5)} rx={1.5} />
              {(k % Math.ceil(n / 8) === 0) && <text x={cx(k)} y={H - 8} textAnchor="middle">{c.label}</text>}
            </g>
          );
        })}
        <ChartMarkerLines markers={marks} x={cx} top={P.t} bottom={H - P.b} width={W} />
        {i !== null && <line className="tw-chart__guide" x1={cx(i)} x2={cx(i)} y1={P.t} y2={H - P.b} />}
        {data.map((_, k) => <rect key={k} x={cx(k) - step / 2} y={0} width={step} height={H} fill="transparent" onMouseEnter={() => setI(k)} />)}
      </svg>
      <div className="tw-legend" aria-hidden="true">
        <span className="tw-legend__item"><svg width="12" height="12"><rect x="1.5" y="1.5" width="9" height="9" rx="1.5" className="tw-candle__key tw-candle__key--up" /></svg>Closed above open</span>
        <span className="tw-legend__item"><svg width="12" height="12"><rect x="1.5" y="1.5" width="9" height="9" rx="1.5" className="tw-candle__key tw-candle__key--down" /></svg>Closed below open</span>
      </div>
    </Wrap>
  );
}
