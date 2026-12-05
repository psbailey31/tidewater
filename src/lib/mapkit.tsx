import { useCallback, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent, WheelEvent } from "react";
import { Icon } from "./icons";
import { distanceKm, formatDistance, greatCircle } from "./geo";
import type { LatLon } from "./geo";

export type MapTone = "accent" | "ok" | "warn" | "bad";
export type MapMarker = {
  lat: number; lon: number; label: string; tone?: MapTone;
  /** Size bubbles by value: the largest value gets the largest bubble. */
  value?: number;
  /** Extra line in the hover text. */
  detail?: string;
};
export type MapLine = {
  from: LatLon; to: LatLon; label?: string; tone?: MapTone; dashed?: boolean;
  /** Draw a straight line instead of the shortest path over the globe. */
  straight?: boolean;
  /** Show the distance at the middle of the line. */
  showDistance?: boolean;
  /** Line width multiplier, e.g. for traffic volume. */
  weight?: number;
  /** Animate dashes along the line from `from` to `to`, for traffic or replication. Stays still when the user prefers reduced motion. */
  flow?: boolean;
};

/* ---------- Zoom and pan ---------- */
export type ZoomState = ReturnType<typeof useZoomPan>;

/**
 * Zoom and pan for an SVG map of the given size. Ctrl/⌘ + wheel or double-click zooms at the pointer,
 * dragging pans once zoomed in, and the returned buttons zoom about the centre.
 */
export function useZoomPan(width: number, height: number, { enabled = true, max = 12 }: { enabled?: boolean; max?: number } = {}) {
  const [v, setV] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const moved = useRef(false);
  const clamp = useCallback((k: number, x: number, y: number) => {
    const kk = Math.max(1, Math.min(max, k)), w = width / kk, h = height / kk;
    return { k: kk, x: Math.max(0, Math.min(width - w, x)), y: Math.max(0, Math.min(height - h, y)) };
  }, [width, height, max]);
  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => setV((s) => {
    const w = width / s.k, h = height / s.k;
    const px = cx ?? s.x + w / 2, py = cy ?? s.y + h / 2;
    const k = Math.max(1, Math.min(max, s.k * factor));
    return clamp(k, px - ((px - s.x) * s.k) / k, py - ((py - s.y) * s.k) / k);
  }), [width, height, max, clamp]);

  /** Pointer position in map units (works with any zoom). */
  const toSvg = (e: { clientX: number; clientY: number; currentTarget: Element }) => {
    const svg = (e.currentTarget.closest("svg") ?? e.currentTarget) as SVGSVGElement;
    const ctm = svg.getScreenCTM?.();
    if (ctm && svg.createSVGPoint) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(ctm.inverse()); return { x: q.x, y: q.y }; }
    const r = svg.getBoundingClientRect();
    return { x: v.x + ((e.clientX - r.left) / r.width) * (width / v.k), y: v.y + ((e.clientY - r.top) / r.height) * (height / v.k) };
  };
  const svgProps = enabled ? {
    onWheel: (e: WheelEvent<SVGSVGElement>) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const p = toSvg(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y); },
    onDoubleClick: (e: MouseEvent<SVGSVGElement>) => { const p = toSvg(e); zoomAt(e.shiftKey ? 0.5 : 2, p.x, p.y); },
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { moved.current = false; if (v.k > 1) drag.current = { px: e.clientX, py: e.clientY, x: v.x, y: v.y, moved: false }; },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      const d = drag.current;
      if (!d || e.buttons !== 1) return;
      const r = e.currentTarget.getBoundingClientRect();
      const dx = ((e.clientX - d.px) / r.width) * (width / v.k), dy = ((e.clientY - d.py) / r.height) * (height / v.k);
      if (Math.abs(e.clientX - d.px) + Math.abs(e.clientY - d.py) > 3) { moved.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
      setV((s) => clamp(s.k, d.x - dx, d.y - dy));
    },
    onPointerUp: () => { drag.current = null; },
  } : {};
  return {
    k: v.k,
    viewBox: `${v.x} ${v.y} ${width / v.k} ${height / v.k}`,
    svgProps, toSvg,
    /** Zoom by `factor` about a point in map units. */
    zoomAt,
    zoomIn: () => zoomAt(1.6), zoomOut: () => zoomAt(1 / 1.6), reset: () => setV({ k: 1, x: 0, y: 0 }),
    /** True right after a drag, so a click at the end of a pan is ignored. */
    dragged: () => moved.current,
    enabled,
  };
}

/** Zoom buttons for a map. Put it inside the map's frame. */
export function MapControls({ zoom }: { zoom: ZoomState }) {
  if (!zoom.enabled) return null;
  return (
    <div className="tw-mapctl" role="group" aria-label="Zoom">
      <button type="button" className="tw-mapctl__btn" aria-label="Zoom in" onClick={zoom.zoomIn}><Icon name="plus" size={14} /></button>
      <button type="button" className="tw-mapctl__btn" aria-label="Zoom out" disabled={zoom.k <= 1} onClick={zoom.zoomOut}><Icon name="minus" size={14} /></button>
      {zoom.k > 1 && <button type="button" className="tw-mapctl__btn" aria-label="Reset zoom" onClick={zoom.reset}><Icon name="globe" size={14} /></button>}
    </div>
  );
}

/* ---------- Clusters ---------- */
export type MapCluster<T extends { lat: number; lon: number }> = { x: number; y: number; members: T[] };

/**
 * Groups items whose projected positions are within `radius` map units of each other.
 * Items that project to nothing are dropped. A lone item comes back as a cluster of one.
 */
export function clusterMarkers<T extends { lat: number; lon: number }>(items: T[], project: (lat: number, lon: number) => { x: number; y: number } | null, radius: number): MapCluster<T>[] {
  const out: MapCluster<T>[] = [];
  for (const m of items) {
    const p = project(m.lat, m.lon);
    if (!p) continue;
    const hit = radius > 0 ? out.find((c) => Math.hypot(c.x - p.x, c.y - p.y) <= radius) : undefined;
    if (hit) {
      const n = hit.members.length;
      hit.x = (hit.x * n + p.x) / (n + 1); hit.y = (hit.y * n + p.y) / (n + 1);
      hit.members.push(m);
    } else out.push({ x: p.x, y: p.y, members: [m] });
  }
  return out;
}

/* ---------- Numbered legend ---------- */
/** Break points between the five shades of a value map: the quartiles of the positive values. */
export function valueBreaks(values: Record<string, number> | undefined): { min: number; cuts: [number, number, number]; max: number } {
  const nums = Object.values(values ?? {}).filter((v) => v > 0).sort((a, b) => a - b);
  const q = (p: number) => nums[Math.floor(p * (nums.length - 1))] ?? 0;
  return { min: nums[0] ?? 0, cuts: [q(0.25), q(0.5), q(0.75)], max: nums[nums.length - 1] ?? 0 };
}

/** The shade scale of a value map with the number range each shade stands for. `numbers={false}` gives "Less … More". */
export function MapScale({ values, format = (v: number) => v.toLocaleString(), numbers = true, label = "Scale" }: { values?: Record<string, number>; format?: (v: number) => string; numbers?: boolean; label?: string }) {
  if (!values) return null;
  const { min, cuts, max } = valueBreaks(values);
  if (!numbers) return <span className="tw-heatmap__legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`tw-heatmap__cell--${l}`} />)} More</span>;
  if (max <= 0) return null;
  const edges = [min, ...cuts, max];
  return (
    <ul className="tw-mapscale" aria-label={label}>
      <li><i className="tw-heatmap__cell--0" />No data</li>
      {[1, 2, 3, 4].map((l) => (
        <li key={l}><i className={`tw-heatmap__cell--${l}`} />{l === 1 ? `Up to ${format(edges[1])}` : l === 4 ? `Over ${format(edges[3])}` : `${format(edges[l - 1])} to ${format(edges[l])}`}</li>
      ))}
    </ul>
  );
}

/* ---------- Markers and lines ---------- */
/**
 * Draws markers and lines on any of the kit's maps, given a function that projects latitude and longitude
 * into the map's units. `wrapWidth` breaks lines that cross the edge of a world map.
 */
export function MapOverlay({ markers = [], lines = [], project, unit, k = 1, wrapWidth, onMarkerSelect, onHover, locale, format = (v: number) => v.toLocaleString(), distanceUnit, cluster, onClusterSelect }: {
  markers?: MapMarker[]; lines?: MapLine[];
  project: (lat: number, lon: number) => { x: number; y: number } | null;
  unit: number; k?: number; wrapWidth?: number;
  onMarkerSelect?: (m: MapMarker) => void;
  onHover?: (text: string | null) => void;
  locale?: string; format?: (v: number) => string; distanceUnit?: "km" | "mi";
  /** Merge markers closer than this many marker widths into one numbered circle. `true` is 4. Clusters split as the map zooms in. */
  cluster?: boolean | number;
  /** A cluster was clicked. `at` is its position in map units, for zooming to it. */
  onClusterSelect?: (members: MapMarker[], at: { x: number; y: number }) => void;
}) {
  const u = unit / k;
  const radius = cluster ? u * (typeof cluster === "number" ? cluster : 4) : 0;
  const groups = useMemo(() => clusterMarkers(markers, project, radius), [markers, project, radius]);
  // A cluster of valued markers is one bubble sized by the total, so the biggest total sets the scale.
  const totalOf = (c: { members: MapMarker[] }) => (c.members.some((x) => x.value !== undefined) ? c.members.reduce((s, x) => s + (x.value ?? 0), 0) : undefined);
  const maxV = Math.max(0, ...groups.map((c) => totalOf(c) ?? 0));
  const paths = useMemo(() => lines.map((l) => {
    const pts = (l.straight ? [l.from, l.to] : greatCircle(l.from, l.to, 72)).map((p) => project(p.lat, p.lon));
    let d = "", prev: { x: number; y: number } | null = null;
    for (const p of pts) {
      if (!p) { prev = null; continue; }
      const jump = prev && wrapWidth !== undefined && Math.abs(p.x - prev.x) > wrapWidth / 2;
      d += `${!prev || jump ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`;
      prev = p;
    }
    const mid = pts[Math.floor(pts.length / 2)];
    const km = distanceKm(l.from, l.to);
    return { l, d, mid, km };
  }), [lines, project, wrapWidth]);
  const lineText = (x: (typeof paths)[number]) => [x.l.label, formatDistance(x.km, { locale, unit: distanceUnit })].filter(Boolean).join(" · ");
  return (
    <g className="tw-mapov">
      {paths.map((x, i) => (
        <g key={i} className={`tw-mapov__line tw-mapov__line--${x.l.tone ?? "accent"}`} onMouseEnter={() => onHover?.(lineText(x))} onMouseLeave={() => onHover?.(null)}>
          <path d={x.d} className="tw-mapov__hit" strokeWidth={u * 3} />
          <path d={x.d} className={`tw-mapov__path${x.l.flow ? " is-flow" : ""}`} strokeWidth={u * 0.45 * (x.l.weight ?? 1)}
            strokeDasharray={x.l.flow ? `${u * 1.4} ${u * 1.8}` : x.l.dashed ? `${u * 1.6} ${u * 1.2}` : undefined}
            style={x.l.flow ? ({ ["--flow-len" as string]: `${-u * 3.2}` } as CSSProperties) : undefined} />
          {x.l.showDistance && x.mid && (
            <text x={x.mid.x} y={x.mid.y - u * 1.2} className="tw-mapov__label" fontSize={u * 2.6} strokeWidth={u * 0.8}>{formatDistance(x.km, { locale, unit: distanceUnit })}</text>
          )}
        </g>
      ))}
      {groups.map((c) => {
        const m = c.members[0];
        if (c.members.length > 1) {
          const n = c.members.length;
          const total = totalOf(c);
          const sized = total !== undefined && maxV > 0;
          const r = sized ? u * Math.max(2, 1.2 + 4.2 * Math.sqrt(total / maxV)) : u * (1.6 + Math.min(1.4, Math.log10(n) * 0.9));
          const names = c.members.map((x) => x.label);
          const text = `${n} places${total !== undefined ? `, ${format(total)} in total` : ""}: ${names.slice(0, 4).join(", ")}${n > 4 ? `, and ${n - 4} more` : ""}`;
          return (
            <g key={`c-${names.join("|")}`} className={`tw-map__marker tw-map__cluster is-clickable${sized ? " is-bubble" : ""}`} onMouseEnter={() => onHover?.(text)} onMouseLeave={() => onHover?.(null)}
              onClick={(e) => { e.stopPropagation(); onClusterSelect?.(c.members, { x: c.x, y: c.y }); }}>
              <circle cx={c.x} cy={c.y} r={r} strokeWidth={u * 0.35} />
              <text x={c.x} y={c.y} fontSize={u * 2.4} className="tw-map__count" dominantBaseline="central">{n}</text>
            </g>
          );
        }
        const p = { x: c.x, y: c.y };
        const bubble = m.value !== undefined && maxV > 0;
        const r = bubble ? u * (1.2 + 4.2 * Math.sqrt((m.value ?? 0) / maxV)) : u * 0.75;
        const text = [m.label, m.value !== undefined ? format(m.value) : null, m.detail].filter(Boolean).join(" · ");
        return (
          <g key={`${m.label}-${m.lat}-${m.lon}`} className={`tw-map__marker tw-map__marker--${m.tone ?? "accent"}${bubble ? " is-bubble" : ""}${onMarkerSelect ? " is-clickable" : ""}`}
            onMouseEnter={() => onHover?.(text)} onMouseLeave={() => onHover?.(null)} onClick={(e) => { e.stopPropagation(); onMarkerSelect?.(m); }}>
            {!bubble && <circle cx={p.x} cy={p.y} r={u * 2} className="tw-map__ring" strokeWidth={u * 0.45} />}
            <circle cx={p.x} cy={p.y} r={r} strokeWidth={bubble ? u * 0.3 : 0} />
          </g>
        );
      })}
    </g>
  );
}
