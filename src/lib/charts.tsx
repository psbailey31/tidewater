import { useId } from "react";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";
import { describeParts, describeSeries } from "./summary";
import { BrushRect, ChartMarkerLines, describeMarkers, useBrush, useResolvedMarkers, useSyncedIndex } from "./chartgroup";
import type { ChartMarker, ChartZoomProps } from "./chartgroup";
import { useTweened } from "./live";
/* Dependency-free SVG charts. All colours come from CSS variables. */
const W = 480, H = 200, P = { l: 34, r: 8, t: 10, b: 22 };

const scale = (data: number[], h = H - P.t - P.b, top = 0) => {
  const max = Math.max(...data, top, 1);
  return data.map((v) => (v / max) * h);
};

/** A limit drawn across a chart, such as an SLO or a quota. */
export type ChartThreshold = {
  value: number;
  label: string;
  /** "max" (default): the value should stay below the line. "min": it should stay above. */
  kind?: "max" | "min";
  tone?: "accent" | "ok" | "warn" | "bad";
};
export type ChartLimitProps = {
  /** Limit lines, such as an SLO: [{ value: 99.9, label: "SLO", kind: "min" }]. The scale grows to include them, and the summary says where they were breached. */
  thresholds?: ChartThreshold[];
};
/** The top of the scale: the biggest value or limit. */
export const topOf = (values: number[], th?: ChartThreshold[]) => Math.max(...values, ...(th ?? []).map((t) => t.value), 1);

/** @internal Dashed limit lines with a label. */
export function ChartLimitLines({ thresholds, max, right = P.r }: { thresholds?: ChartThreshold[]; max: number; right?: number }) {
  if (!thresholds?.length) return null;
  return (
    <g className="tw-chart__limits">
      {thresholds.map((t, k) => {
        const y = H - P.b - (t.value / max) * (H - P.t - P.b);
        return (
          <g key={`${t.label}-${k}`} className={`tw-chart__limit tw-chart__limit--${t.tone ?? "bad"}`}>
            <line x1={P.l} x2={W - right} y1={y} y2={y} />
            <text x={W - right - 4} y={y - 4} textAnchor="end">{t.label}</text>
          </g>
        );
      })}
    </g>
  );
}

/** Text for the summary: where each limit was breached. `values` is what is compared (e.g. each point, or stacked totals). */
export function describeLimits(th: ChartThreshold[] | undefined, valuesOf: number[] | ((t: ChartThreshold) => number[]), names: string[] | undefined, format: (v: number) => string) {
  if (!th?.length) return "";
  const parts = th.map((t) => {
    const values = typeof valuesOf === "function" ? valuesOf(t) : valuesOf;
    const bad = values.map((v, i) => ((t.kind === "min" ? v < t.value : v > t.value) ? i : -1)).filter((i) => i >= 0);
    const nm = (i: number) => names?.[i] ?? `point ${i + 1}`;
    const where = bad.length === 0 ? (t.kind === "min" ? "never fell below it" : "never went above it")
      : `${t.kind === "min" ? "below it" : "above it"} at ${bad.slice(0, 3).map(nm).join(", ")}${bad.length > 3 ? ` and ${bad.length - 3} more` : ""}`;
    return `${t.label} (${format(t.value)}): ${where}`;
  });
  return ` Limits: ${parts.join("; ")}.`;
}
const x = (i: number, n: number) => P.l + (i / Math.max(n - 1, 1)) * (W - P.l - P.r);

const tick = (v: number) => (v >= 10000 ? `${Math.round(v / 1000)}k` : v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`);

function Axes({ n, labels, max, band }: { n: number; labels?: string[]; max?: number; band?: boolean }) {
  const bx = (i: number) => P.l + ((W - P.l - P.r) / n) * (i * (n / Math.max(labels?.length ?? 1, 1)) + 0.5);
  return (
    <g>
      {[0, 0.5, 1].map((f) => {
        const y = P.t + (1 - f) * (H - P.t - P.b);
        return (
          <g key={f}>
            <line className="tw-grid" x1={P.l} x2={W - P.r} y1={y} y2={y} />
            {max !== undefined && <text x={P.l - 6} y={y + 3} textAnchor="end">{tick(max * f)}</text>}
          </g>
        );
      })}
      {labels?.map((l, i) => (
        band
          ? <text key={i} x={bx(i)} y={H - 6} textAnchor="middle">{l}</text>
          : <text key={i} x={P.l + (i / Math.max(labels.length - 1, 1)) * (W - P.l - P.r)} y={H - 6} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>{l}</text>
      ))}
    </g>
  );
}

const linePath = (data: number[], top = 0) => {
  const ys = scale(data, undefined, top).map((v) => H - P.b - v);
  return ys.map((y, i) => `${i ? "L" : "M"}${x(i, data.length).toFixed(1)},${y.toFixed(1)}`).join(" ");
};

/* ---------- Hover readout shared by Line, Area, Bar and Tide ----------
   Pointer or arrow keys move a crosshair; the readout is announced to screen readers. */
export type ChartHoverProps = {
  /** Name of each point, e.g. hours or dates. Falls back to the point number. */
  pointLabels?: string[];
  /** Formats the value in the readout. */
  format?: (v: number) => string;
  /** Accessible name of the chart. */
  title?: string;
  /** Value labels on the left edge. On by default. */
  yAxis?: boolean;
  /**
   * Plain-English description worked out from the data ("rose 18% from 212 to 250, peaking on Tue").
   * Always given to screen readers. true also shows it under the chart, a string replaces it, false turns it off.
   */
  summary?: boolean | string;
  /** Moments to point out, such as deploys: { at: "Tue" or 3, label, tone? }. A ChartGroup's markers are added. */
  markers?: ChartMarker[];
  /** When the data changes, lines and bars glide to the new values. On by default; off with reduced motion. */
  animate?: boolean;
} & ChartZoomProps;

/* The summary line: visible caption or screen-reader-only text, linked with aria-describedby. */
export function ChartSummary({ id, text, visible }: { id: string; text: string | null; visible: boolean }) {
  if (!text) return null;
  return visible ? <p id={id} className="tw-chart__summary">{text}</p> : <span id={id} className="tw-sr">{text}</span>;
}
const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));

function Frame({ n, data, yAt, title, pointLabels: pl, labels, format = fmt, summary, band, markers, times, onZoom, thresholds, max, children }: ChartHoverProps & ChartLimitProps & {
  n: number; data: number[]; yAt: (i: number) => number; labels?: string[]; band?: boolean; max?: number; children: ReactNode;
}) {
  const cx = (k: number) => (band ? P.l + ((W - P.l - P.r) / n) * (k + 0.5) : x(k, n));
  const sid = useId();
  const pointLabels = pl ?? (labels?.length === data.length ? labels : undefined);
  // Shared with the other charts in a ChartGroup, so hovering one shows the same point on all.
  const { i, set: setI, remote } = useSyncedIndex(n, pointLabels);
  const marks = useResolvedMarkers(markers, n, pointLabels);
  const brush = useBrush(n, { times, onZoom }, pointLabels);
  const text = summary === false ? null : typeof summary === "string" ? summary
    : describeSeries(data, { name: title, pointLabels, format }) + describeLimits(thresholds, data, pointLabels, format) + describeMarkers(marks, pointLabels);
  const step = (W - P.l - P.r) / (band ? n : Math.max(n - 1, 1));
  const onKey = (e: KeyboardEvent) => {
    if (brush.key(e, i)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); setI(Math.min(n - 1, (i ?? -1) + 1)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); setI(Math.max(0, (i ?? n) - 1)); }
    else if (e.key === "Escape") setI(null);
  };
  const name = i !== null ? (pointLabels?.[i] ?? `#${i + 1}`) : "";
  const here = i !== null ? marks.filter((m) => m.index === i) : [];
  return (
    <div className={`tw-chartwrap${brush.enabled ? " is-zoomable" : ""}`} tabIndex={0} role="group"
      aria-label={`${title ?? "Chart"}. Use left and right arrows to read values.${brush.enabled ? " Hold Shift with the arrows, then press Enter, to zoom into a range." : ""}`} aria-describedby={text ? sid : undefined}
      onKeyDown={onKey} onBlur={() => setI(null)} onMouseLeave={() => setI(null)} onDoubleClick={brush.out}>
      <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {children}
        {max ? <ChartLimitLines thresholds={thresholds} max={max} /> : null}
        <ChartMarkerLines markers={marks} x={cx} top={P.t} bottom={H - P.b} width={W} />
        <BrushRect sel={brush.sel} cx={cx} step={step} band={band} top={P.t} bottom={H - P.b} />
        {i !== null && !band && <line className="tw-chart__guide" x1={cx(i)} x2={cx(i)} y1={P.t} y2={H - P.b} />}
        {i !== null && <circle className="tw-chart__dot" cx={cx(i)} cy={yAt(i)} r={3.5} />}
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={cx(k) - step / 2} y={0} width={step} height={H} fill="transparent"
            onMouseEnter={() => { setI(k); brush.enter(k); }} onMouseDown={(e) => brush.down(e, k)} />
        ))}
      </svg>
      {i !== null && (
        <div className={`tw-chart-tip${remote ? " is-remote" : ""}`} style={{ left: `${(cx(i) / W) * 100}%`, top: `${(yAt(i) / H) * 100}%` }}>
          <span>{name}</span><strong className="tw-num">{format(data[i])}</strong>
          {here.map((m) => <span key={m.label} className={`tw-chart-tip__mark tw-chart-tip__mark--${m.tone ?? "accent"}`}>{m.label}</span>)}
        </div>
      )}
      <span className="tw-sr" aria-live="polite">{i !== null && !remote ? `${name}: ${format(data[i])}${here.length ? `. ${here.map((m) => m.label).join(", ")}` : ""}` : ""}</span>
      <span className="tw-sr" aria-live="polite">{brush.status}</span>
      <ChartSummary id={sid} text={text} visible={summary === true || typeof summary === "string"} />
    </div>
  );
}

const yLine = (data: number[], top = 0) => { const hs = scale(data, undefined, top); return (i: number) => H - P.b - hs[i]; };

/* Values drawn on screen: they glide to new data. Readouts and summaries use the real values. */
const useShown = (data: number[], animate?: boolean) => useTweened(data, animate === false ? 0 : 450);

export function LineChart({ data, labels, ...hover }: { data: number[]; labels?: string[] } & ChartHoverProps & ChartLimitProps) {
  const v = useShown(data, hover.animate);
  const top = topOf(v, hover.thresholds);
  return (
    <Frame n={data.length} data={data} yAt={yLine(v, top)} title="Line chart" labels={labels} max={top} {...hover}>
      <Axes n={data.length} labels={labels} max={hover.yAxis === false ? undefined : top} />
      <path d={linePath(v, top)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </Frame>
  );
}

export function AreaChart({ data, labels, ...hover }: { data: number[]; labels?: string[] } & ChartHoverProps & ChartLimitProps) {
  const id = useId();
  const v = useShown(data, hover.animate);
  const top = topOf(v, hover.thresholds);
  const d = linePath(v, top);
  const last = x(data.length - 1, data.length), first = x(0, data.length);
  return (
    <Frame n={data.length} data={data} yAt={yLine(v, top)} title="Area chart" labels={labels} max={top} {...hover}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".32" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Axes n={data.length} labels={labels} max={hover.yAxis === false ? undefined : top} />
      <path d={`${d} L${last},${H - P.b} L${first},${H - P.b} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" />
    </Frame>
  );
}

export function BarChart({ data, labels, highlight, ...hover }: { data: number[]; labels?: string[]; highlight?: number } & ChartHoverProps & ChartLimitProps) {
  const v = useShown(data, hover.animate);
  const top = topOf(v, hover.thresholds);
  const hs = scale(v, undefined, top);
  const step = (W - P.l - P.r) / data.length, bw = step * 0.62;
  return (
    <Frame n={data.length} data={data} yAt={(i) => H - P.b - hs[i]} title="Bar chart" labels={labels} band max={top} {...hover}>
      <Axes n={data.length} labels={labels} band max={hover.yAxis === false ? undefined : top} />
      {hs.map((h, i) => (
        <rect key={i} x={P.l + step * (i + 0.5) - bw / 2} y={H - P.b - h} width={bw} height={h} rx={2}
          fill="var(--accent)" opacity={highlight === undefined || highlight === i ? 1 : 0.35} />
      ))}
    </Frame>
  );
}

/* Smooth curve through points (Catmull-Rom as cubic Béziers), kept inside the plot so it never dips below the baseline. */
function smoothPath(pts: { x: number; y: number }[], top: number, bottom: number) {
  if (!pts.length) return "";
  const clamp = (y: number) => Math.max(top, Math.min(bottom, y));
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: clamp(p1.y + (p2.y - p0.y) / 6) };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: clamp(p2.y - (p3.y - p1.y) / 6) };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * "Tide" chart, drawn like a tide gauge: each column is a stack of level marks that get stronger towards the top,
 * standing in a faint post, with a waterline joining the tops and the marks reflected below the baseline.
 * Good for a day of hourly counts.
 */
export function TideChart({ data, labels, ...hover }: { data: number[]; labels?: string[] } & ChartHoverProps) {
  const v = useShown(data, hover.animate);
  const n = data.length;
  const ih = H - P.t - P.b;
  // The gauge takes the top 70%; below the baseline the marks are mirrored, fading out like a reflection in water.
  const gaugeH = ih * 0.7, base = P.t + gaugeH, depth = ih - gaugeH - 2;
  const max = Math.max(...v, 1);
  const step = (W - P.l - P.r) / Math.max(n - 1, 1);
  const bw = Math.max(2, Math.min(step * 0.5, 12));
  // Marks sit on a fixed pitch, like the graduations on a gauge, so columns line up across the chart.
  const PITCH = 5, MARK = 3;
  const counts = v.map((val) => (val > 0 ? Math.max(1, Math.round(((val / max) * gaugeH) / PITCH)) : 0));
  const topAt = (i: number) => base - counts[i] * PITCH + (PITCH - MARK);
  const water = smoothPath(counts.map((_, i) => ({ x: x(i, n), y: topAt(i) - 3 })), P.t, base);
  const showY = hover.yAxis !== false;
  return (
    <Frame n={n} data={data} yAt={topAt} title="Tide chart" labels={labels} {...hover}>
      <g>
        {[0, 0.5, 1].map((f) => {
          const y = base - f * gaugeH;
          return (
            <g key={f}>
              <line className="tw-grid" x1={P.l} x2={W - P.r} y1={y} y2={y} />
              {showY && <text x={P.l - 6} y={y + 3} textAnchor="end">{tick(max * f)}</text>}
            </g>
          );
        })}
        {labels?.map((l, i) => (
          <text key={i} x={P.l + (i / Math.max(labels.length - 1, 1)) * (W - P.l - P.r)} y={H - 6} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>{l}</text>
        ))}
      </g>
      <g className="tw-tide">
        {counts.map((c, i) => {
          const cx = x(i, n) - bw / 2;
          // Reflection: about 45% as many marks as the column, within the space below the baseline.
          const r = Math.min(Math.round(c * 0.45), Math.floor(depth / PITCH));
          return (
            <g key={i}>
              <rect className="tw-tide__post" x={cx} y={P.t} width={bw} height={gaugeH} rx={Math.min(2, bw / 2)} />
              {Array.from({ length: c }, (_, k) => (
                <rect key={k} className="tw-tide__mark" x={cx} y={base - (k + 1) * PITCH + (PITCH - MARK)} width={bw} height={MARK} rx={1}
                  opacity={0.3 + (0.7 * (k + 1)) / c} />
              ))}
              {Array.from({ length: r }, (_, k) => (
                <rect key={`r${k}`} className="tw-tide__mark tw-tide__mark--reflect" x={cx} y={base + 2 + k * PITCH} width={bw} height={MARK} rx={1}
                  opacity={0.26 * (1 - k / Math.max(r, 1))} />
              ))}
            </g>
          );
        })}
        <path className="tw-tide__water" d={water} />
      </g>
    </Frame>
  );
}

export function Donut({ parts, size = 140, title }: { parts: { label: string; value: number; color: string }[]; size?: number; /** Accessible name; the largest share is added to it. */ title?: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={describeParts(parts, { name: title ?? "Donut chart" })}>
      <g transform="rotate(-90 70 70)">
        {parts.map((p) => {
          const len = (p.value / total) * c;
          const el = (
            <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="16"
              strokeDasharray={`${Math.max(len - 2, 0)} ${c}`} strokeDashoffset={-off} />
          );
          off += len;
          return el;
        })}
      </g>
      <text x="70" y="74" textAnchor="middle" style={{ fontSize: 20, fill: "var(--text)", fontFamily: "var(--font)" }}>{total}</text>
    </svg>
  );
}

export function Sparkline({ data, width = 96, height = 28, title }: { data: number[]; width?: number; height?: number; /** When given, the sparkline is announced with a summary of the trend; otherwise it is decorative. */ title?: string }) {
  const max = Math.max(...data, 1), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * (height - 4) - 2}`);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} {...(title ? { role: "img", "aria-label": describeSeries(data, { name: title }) } : { "aria-hidden": true })}>
      <polyline points={pts.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Halftone field: a grid of dots whose size follows the data. Original take on a dot-matrix chart. */
export function HalftoneChart({ data, rows = 12, labels }: { data: number[]; rows?: number; labels?: string[] }) {
  const max = Math.max(...data, 1);
  const cw = (W - P.l - P.r) / data.length;
  const ch = (H - P.t - P.b) / rows;
  const dots: ReactElement[] = [];
  data.forEach((v, i) => {
    const fill = (v / max) * rows;
    for (let r = 0; r < rows; r++) {
      const level = Math.max(0, Math.min(1, fill - r));
      const rad = Math.max(0.6, level * Math.min(cw, ch) * 0.42);
      dots.push(<circle key={`${i}-${r}`} cx={P.l + cw * (i + 0.5)} cy={H - P.b - ch * (r + 0.5)} r={rad}
        fill={level > 0 ? "var(--accent)" : "var(--line)"} opacity={level > 0 ? 0.35 + level * 0.65 : 1} />);
    }
  });
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Halftone chart">
      {dots}
      {labels?.map((l, i) => (
        <text key={i} x={P.l + (i / (labels.length - 1 || 1)) * (W - P.l - P.r)} y={H - 6} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>{l}</text>
      ))}
    </svg>
  );
}

/** Ridgeline: several series stacked as overlapping filled curves. */
export function RidgelineChart({ series, overlap = 1.8 }: { series: { label: string; data: number[] }[]; overlap?: number }) {
  const n = series.length;
  const band = (H - P.t - P.b) / n;
  const max = Math.max(...series.flatMap((s) => s.data), 1);
  return (
    <svg className="tw-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Ridgeline chart">
      {series.map((s, k) => {
        const base = P.t + band * (k + 1);
        const pts = s.data.map((v, i) => [x(i, s.data.length), base - (v / max) * band * overlap] as const);
        const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
        const area = `${line} L${pts[pts.length - 1][0]},${base} L${pts[0][0]},${base} Z`;
        return (
          <g key={s.label}>
            <path d={area} fill="var(--surface)" />
            <path d={area} fill="var(--accent)" opacity={0.12 + (k / n) * 0.25} />
            <path d={line} fill="none" stroke="var(--accent)" strokeWidth={1.4} />
            <text x={2} y={base - 2}>{s.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Small legend row for any chart. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="tw-legend">
      {items.map((i) => <span key={i.label}><span className="tw-legend__dot" style={{ background: i.color }} />{i.label}</span>)}
    </div>
  );
}
