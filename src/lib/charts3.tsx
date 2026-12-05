import { useMemo, useState } from "react";
import { SERIES_COLORS } from "./charts2";

const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));

/* ---------- FunnelChart ---------- */
/** Stages from first to last with how many made it through each, as bars that narrow. Shows step and overall conversion. */
export function FunnelChart({ stages, format = fmt, title = "Funnel" }: {
  stages: { label: string; value: number }[]; format?: (v: number) => string; title?: string;
}) {
  const first = stages[0]?.value || 1;
  const max = Math.max(...stages.map((s) => s.value), 1);
  return (
    <figure className="tw-funnel" aria-label={title} role="group">
      {stages.map((s, i) => {
        const prev = i ? stages[i - 1].value : s.value;
        const step = prev ? s.value / prev : 0;
        return (
          <div key={s.label} className="tw-funnel__row">
            <span className="tw-funnel__label">{s.label}</span>
            <span className="tw-funnel__track">
              <span className="tw-funnel__bar" style={{ width: `${(s.value / max) * 100}%`, opacity: 1 - i * (0.5 / Math.max(stages.length - 1, 1)) }} />
            </span>
            <span className="tw-funnel__value tw-num">{format(s.value)}</span>
            <span className="tw-funnel__pct tw-num tw-sub" title={`${Math.round((s.value / first) * 1000) / 10}% of ${stages[0].label}`}>
              {i === 0 ? "100%" : `${(step * 100).toFixed(step < 0.1 ? 1 : 0)}%`}
            </span>
          </div>
        );
      })}
      <figcaption className="tw-sub">Last column: share of the stage before. Overall: {((stages[stages.length - 1]?.value ?? 0) / first * 100).toFixed(1)}%.</figcaption>
    </figure>
  );
}

/* ---------- SankeyChart ---------- */
export type SankeyLink = { source: string; target: string; value: number };

/**
 * Flows between steps: the width of each band is its volume. Nodes are placed in columns by their
 * distance from the start. Links must not form a cycle.
 */
export function SankeyChart({ links, format = fmt, title = "Flow", height = 260, colors }: {
  links: SankeyLink[]; format?: (v: number) => string; title?: string; height?: number;
  /** Colour per node name; others use the series colours by column. */
  colors?: Record<string, string>;
}) {
  const W = 640, H = height, NODE = 10, GAP = 10, PADX = 4;
  const [hover, setHover] = useState<number | null>(null);
  const layout = useMemo(() => {
    const names = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    const col = new Map<string, number>(names.map((n) => [n, 0]));
    for (let pass = 0; pass < names.length; pass++) for (const l of links) col.set(l.target, Math.max(col.get(l.target)!, col.get(l.source)! + 1));
    const cols = Math.max(...col.values()) + 1;
    const inV = new Map<string, number>(), outV = new Map<string, number>();
    for (const l of links) { outV.set(l.source, (outV.get(l.source) ?? 0) + l.value); inV.set(l.target, (inV.get(l.target) ?? 0) + l.value); }
    const val = (n: string) => Math.max(inV.get(n) ?? 0, outV.get(n) ?? 0);
    const byCol = Array.from({ length: cols }, (_, c) => names.filter((n) => col.get(n) === c));
    const k = Math.min(...byCol.map((ns) => (H - GAP * (ns.length - 1)) / Math.max(ns.reduce((s, n) => s + val(n), 0), 1)));
    const node = new Map<string, { x: number; y: number; h: number; c: number; out: number; in: number }>();
    byCol.forEach((ns, c) => {
      const total = ns.reduce((s, n) => s + val(n) * k, 0) + GAP * (ns.length - 1);
      let y = (H - total) / 2;
      const x = PADX + (c / Math.max(cols - 1, 1)) * (W - NODE - PADX * 2);
      for (const n of ns) { const h = val(n) * k; node.set(n, { x, y, h, c, out: y, in: y }); y += h + GAP; }
    });
    const bands = links.map((l) => {
      const s = node.get(l.source)!, t = node.get(l.target)!, w = l.value * k;
      const y0 = s.out + w / 2, y1 = t.in + w / 2;
      s.out += w; t.in += w;
      const x0 = s.x + NODE, x1 = t.x, mx = (x0 + x1) / 2;
      return { l, w, d: `M${x0},${y0}C${mx},${y0} ${mx},${y1} ${x1},${y1}`, c: s.c };
    });
    return { node, bands, cols };
  }, [links, H]);
  const colorOf = (n: string, c: number) => colors?.[n] ?? SERIES_COLORS[c % SERIES_COLORS.length];
  const h = hover !== null ? layout.bands[hover].l : null;
  return (
    <figure className="tw-sankey" role="group" aria-label={title}>
      <svg viewBox={`0 0 ${W} ${H}`} className="tw-sankey__svg" style={{ maxHeight: H * 1.25 }} aria-hidden="true" onMouseLeave={() => setHover(null)}>
        {layout.bands.map((b, i) => (
          <path key={i} d={b.d} className={`tw-sankey__band${hover === i ? " is-on" : ""}`} strokeWidth={Math.max(1, b.w)}
            stroke={colorOf(b.l.source, b.c)} onMouseEnter={() => setHover(i)} />
        ))}
        {[...layout.node].map(([n, p]) => (
          <g key={n}>
            <rect x={p.x} y={p.y} width={NODE} height={Math.max(1, p.h)} rx={2} fill={colorOf(n, p.c)} />
            <text x={p.c === layout.cols - 1 ? p.x - 6 : p.x + NODE + 6} y={p.y + p.h / 2 + 4} textAnchor={p.c === layout.cols - 1 ? "end" : "start"} className="tw-sankey__label">{n}</text>
          </g>
        ))}
      </svg>
      <figcaption className="tw-sub" aria-live="polite">{h ? `${h.source} → ${h.target}: ${format(h.value)}` : "\u00a0"}</figcaption>
      <table className="tw-sr"><caption>{title}</caption><tbody>{links.map((l, i) => <tr key={i}><th scope="row">{l.source} → {l.target}</th><td>{format(l.value)}</td></tr>)}</tbody></table>
    </figure>
  );
}
