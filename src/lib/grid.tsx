import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Icon } from "./icons";
import { Menu } from "./overlays";
import type { MenuItem } from "./overlays";
import { useToast } from "./core";
import { downloadElementPng } from "./export";
import { Freshness } from "./live";
import { FullScreenPanel } from "./gridextras";

/** Where a widget sits, in grid columns and rows. */
export type GridItem = { id: string; x: number; y: number; w: number; h: number };

export type DashboardWidget = {
  id: string;
  title: string;
  /** Short line under the title, such as "Last 7 days". */
  subtitle?: ReactNode;
  content: ReactNode;
  /** Extra buttons in the widget header. */
  actions?: ReactNode;
  /** Adds "Copy as CSV" and "Download CSV" to the widget menu. Return the CSV text, for example from toCSV(). */
  csv?: () => string;
  /** Set false to hide "Save as PNG" (shown by default; it saves the widget's chart or map). */
  png?: boolean;
  /** When the widget's data last loaded. Shows "Updated 12 s ago" in the header. */
  updatedAt?: Date | number | null;
  /** After this many ms the data counts as stale: the time turns amber and the widget dims. Default 2 minutes. */
  staleAfter?: number;
  /** Adds a refresh button next to the time. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** The last refresh failed: said next to the time. */
  error?: Error | string | null;
  /** Size used when the layout has no entry for this widget. Default 4 × 3. */
  defaultSize?: { w: number; h: number };
  minW?: number; minH?: number; maxW?: number; maxH?: number;
};

/* ---------- Layout maths ---------- */
const hits = (a: GridItem, b: GridItem) => a.id !== b.id && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const byPos = (a: GridItem, b: GridItem) => a.y - b.y || a.x - b.x;

/** Moves every widget up as far as it can go, keeping order. */
export function compactLayout(items: GridItem[]): GridItem[] {
  const placed: GridItem[] = [];
  for (const it of [...items].sort(byPos)) {
    const n = { ...it };
    while (n.y > 0 && !placed.some((p) => hits({ ...n, y: n.y - 1 }, p))) n.y--;
    while (placed.some((p) => hits(n, p))) n.y++;
    placed.push(n);
  }
  return placed;
}

/** Puts one widget at a new position or size, pushes anything it now covers downwards, then compacts. */
export function moveInLayout(items: GridItem[], id: string, to: Partial<Omit<GridItem, "id">>): GridItem[] {
  const list = items.map((i) => ({ ...i }));
  const moving = list.find((i) => i.id === id);
  if (!moving) return items;
  Object.assign(moving, to);
  // Anything the moved widget covers goes below it, in turn pushing what it covers.
  const queue = [moving];
  for (let guard = 0; queue.length && guard < 1000; guard++) {
    const top = queue.shift()!;
    for (const other of list) {
      if (other === moving || other === top || !hits(top, other)) continue;
      other.y = top.y + top.h;
      queue.push(other);
    }
  }
  // Compact with the moved widget placed first among equals so it keeps the spot it was dropped on.
  const placed: GridItem[] = [];
  const order = list.sort((a, b) => a.y - b.y || (a === moving ? -1 : b === moving ? 1 : a.x - b.x));
  for (const it of order) {
    while (it.y > 0 && !placed.some((p) => hits({ ...it, y: it.y - 1 }, p))) it.y--;
    while (placed.some((p) => hits(it, p))) it.y++;
    placed.push(it);
  }
  return placed;
}

/** Fills in positions for widgets the layout doesn't mention yet, below everything else. */
function complete(layout: GridItem[], widgets: DashboardWidget[], cols: number): GridItem[] {
  const known = new Map(layout.map((l) => [l.id, l]));
  const out = widgets.filter((w) => known.has(w.id)).map((w) => {
    const l = known.get(w.id)!;
    const ww = Math.min(cols, Math.max(1, l.w));
    return { ...l, w: ww, x: Math.max(0, Math.min(cols - ww, l.x)) };
  });
  for (const w of widgets) {
    if (known.has(w.id)) continue;
    const size = { w: Math.min(cols, w.defaultSize?.w ?? 4), h: w.defaultSize?.h ?? 3 };
    let placed: GridItem | null = null;
    for (let y = 0; !placed && y < 200; y++) for (let x = 0; x + size.w <= cols && !placed; x++) {
      const c = { id: w.id, x, y, ...size };
      if (!out.some((o) => hits(c, o))) placed = c;
    }
    out.push(placed ?? { id: w.id, x: 0, y: 999, ...size });
  }
  return compactLayout(out);
}

/**
 * Layout state saved in localStorage under `key`, with a reset to the default.
 * const [layout, setLayout, reset] = useDashboardLayout("ops-home", DEFAULT_LAYOUT);
 */
export function useDashboardLayout(key: string | null, initial: GridItem[]) {
  const read = (): GridItem[] => {
    if (!key) return initial;
    try { const v = window.localStorage.getItem(key); return v ? (JSON.parse(v) as GridItem[]) : initial; } catch { return initial; }
  };
  const [layout, setState] = useState<GridItem[]>(read);
  const init = useRef(initial);
  const set = useCallback((l: GridItem[]) => {
    setState(l);
    if (key) try { window.localStorage.setItem(key, JSON.stringify(l)); } catch { /* storage blocked */ }
  }, [key]);
  const reset = useCallback(() => {
    setState(init.current);
    if (key) try { window.localStorage.removeItem(key); } catch { /* storage blocked */ }
  }, [key]);
  return [layout, set, reset] as const;
}

/* ---------- Component ---------- */
type Drag = { id: string; mode: "move" | "resize"; px: number; py: number; start: GridItem; dx: number; dy: number };

/**
 * Widgets on a grid that people can rearrange: drag a widget by its header, resize from the corner,
 * or use the keyboard. Each widget gets a menu to copy or download its data as CSV and save its chart as a PNG.
 * Below `stackBelow` pixels wide the widgets stack in one column.
 */
export function DashboardGrid({ widgets, layout: layoutProp, onLayoutChange, editable = false, columns = 12, rowHeight = 72, gap = 12, stackBelow = 640, onRemove, label = "Dashboard", fullscreen = true }: {
  /** Adds "Full screen" to each widget menu, which shows that widget over the whole page. Set false to hide it. */
  fullscreen?: boolean;
  widgets: DashboardWidget[];
  /** Positions by widget id. Widgets without one are placed below the rest. Use useDashboardLayout to save it. */
  layout?: GridItem[];
  onLayoutChange?: (layout: GridItem[]) => void;
  /** Turns on dragging, resizing and the keyboard controls. */
  editable?: boolean;
  columns?: number;
  /** Height of one row in pixels. */
  rowHeight?: number;
  gap?: number;
  stackBelow?: number;
  /** Adds "Remove" to each widget menu. */
  onRemove?: (id: string) => void;
  label?: string;
}) {
  const toast = useToast();
  const helpId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);
  const [own, setOwn] = useState<GridItem[]>(layoutProp ?? []);
  const source = layoutProp ?? own;
  const layout = useMemo(() => complete(source, widgets, columns), [source, widgets, columns]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [preview, setPreview] = useState<GridItem[] | null>(null);
  const [announce, setAnnounce] = useState("");
  const [full, setFull] = useState<string | null>(null);
  const fullWidget = full ? widgets.find((w) => w.id === full) : undefined;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth || 960);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const commit = (l: GridItem[]) => { if (!layoutProp) setOwn(l); onLayoutChange?.(l); };
  const stacked = width < stackBelow;
  const colW = (width - gap * (columns - 1)) / columns;
  const px = (it: GridItem) => ({ left: it.x * (colW + gap), top: it.y * (rowHeight + gap), width: it.w * colW + (it.w - 1) * gap, height: it.h * rowHeight + (it.h - 1) * gap });
  const shown = preview ?? layout;
  const bottom = Math.max(0, ...shown.map((i) => i.y + i.h));
  const wOf = (id: string) => widgets.find((w) => w.id === id)!;
  const clampSize = (w: DashboardWidget, it: GridItem, nw: number, nh: number) => ({
    w: Math.max(w.minW ?? 2, Math.min(w.maxW ?? columns, columns - it.x, nw)),
    h: Math.max(w.minH ?? 2, Math.min(w.maxH ?? 40, nh)),
  });

  const target = (d: Drag): Partial<GridItem> => {
    const dc = Math.round(d.dx / (colW + gap)), dr = Math.round(d.dy / (rowHeight + gap));
    if (d.mode === "move") return { x: Math.max(0, Math.min(columns - d.start.w, d.start.x + dc)), y: Math.max(0, d.start.y + dr) };
    return clampSize(wOf(d.id), d.start, d.start.w + dc, d.start.h + dr);
  };

  const begin = (e: PointerEvent, id: string, mode: Drag["mode"]) => {
    if (!editable || stacked || e.button !== 0) return;
    if (mode === "move" && (e.target as HTMLElement).closest("button, a, input, select, textarea, [role='menu']")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ id, mode, px: e.clientX, py: e.clientY, start: layout.find((l) => l.id === id)!, dx: 0, dy: 0 });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const d = { ...drag, dx: e.clientX - drag.px, dy: e.clientY - drag.py };
    setDrag(d);
    setPreview(moveInLayout(layout, d.id, target(d)));
  };
  const end = () => {
    if (!drag) return;
    if (preview) commit(preview);
    setDrag(null); setPreview(null);
  };
  useEffect(() => {
    if (!drag) return;
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { setDrag(null); setPreview(null); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [drag]);

  const onHandleKey = (e: KeyboardEvent, id: string) => {
    const dirs: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const v = dirs[e.key];
    if (!v || !editable || stacked) return;
    e.preventDefault();
    const it = layout.find((l) => l.id === id)!;
    const w = wOf(id);
    const next = e.shiftKey
      ? moveInLayout(layout, id, clampSize(w, it, it.w + v[0], it.h + v[1]))
      : moveInLayout(layout, id, { x: Math.max(0, Math.min(columns - it.w, it.x + v[0])), y: Math.max(0, it.y + v[1]) });
    commit(next);
    const n = next.find((l) => l.id === id)!;
    setAnnounce(e.shiftKey ? `${w.title}: ${n.w} columns wide, ${n.h} rows tall` : `${w.title}: column ${n.x + 1}, row ${n.y + 1}`);
  };

  const menuFor = (w: DashboardWidget, el: () => HTMLElement | null): MenuItem[] => {
    const items: MenuItem[] = [];
    if (fullscreen) items.push({ label: "Full screen", icon: <Icon name="maximize" size={14} />, onSelect: () => setFull(w.id) });
    if (w.csv) {
      items.push({ label: "Copy as CSV", icon: <Icon name="copy" size={14} />, onSelect: async () => {
        try { await navigator.clipboard.writeText(w.csv!()); toast(`Copied ${w.title} as CSV`, { tone: "ok" }); }
        catch { toast("Could not copy", { tone: "bad", description: "The browser blocked clipboard access." }); }
      } });
      items.push({ label: "Download CSV", icon: <Icon name="download" size={14} />, onSelect: () => {
        const blob = new Blob(["\ufeff" + w.csv!()], { type: "text/csv;charset=utf-8" });
        const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${slug(w.title)}.csv` });
        document.body.appendChild(a); a.click(); a.remove();
      } });
    }
    if (w.png !== false) {
      items.push({ label: "Save as PNG", icon: <Icon name="file" size={14} />, onSelect: async () => {
        const node = el();
        try {
          const ok = node ? await downloadElementPng(node.querySelector(".tw-gridw__body") ?? node, slug(w.title)) : false;
          if (!ok) toast("Nothing to save", { description: "This widget has no chart or map." });
        } catch (x) { toast("Could not save the image", { tone: "bad", description: x instanceof Error ? x.message : undefined }); }
      } });
    }
    if (onRemove) items.push({ type: "divider" }, { label: "Remove", danger: true, icon: <Icon name="trash" size={14} />, onSelect: () => onRemove(w.id) });
    return items;
  };

  const nodes = useRef(new Map<string, HTMLElement>());
  const ordered = stacked ? [...layout].sort(byPos) : layout;

  return (
    <div ref={box} role="region" aria-label={label} className={`tw-gridd${editable && !stacked ? " is-editing" : ""}${stacked ? " is-stacked" : ""}${drag ? " is-dragging" : ""}`}
      style={stacked ? { gap } : { height: bottom ? bottom * (rowHeight + gap) - gap : 0 }}>
      {drag && !stacked && (() => {
        const p = shown.find((l) => l.id === drag.id);
        return p ? <div className="tw-gridd__ghost" style={px(p)} aria-hidden="true" /> : null;
      })()}
      {ordered.map((it) => {
        const w = wOf(it.id);
        if (!w) return null;
        const pos = shown.find((l) => l.id === it.id) ?? it;
        const isDrag = drag?.id === it.id;
        const base = px(isDrag ? drag.start : pos);
        const style = stacked ? { minHeight: it.h * rowHeight } : isDrag
          ? (drag.mode === "move"
            ? { ...base, transform: `translate(${drag.dx}px, ${drag.dy}px)` }
            : { ...base, width: Math.max(colW, base.width + drag.dx), height: Math.max(rowHeight, base.height + drag.dy) })
          : px(pos);
        const items = menuFor(w, () => nodes.current.get(w.id) ?? null);
        return (
          <section key={it.id} ref={(el) => { if (el) nodes.current.set(it.id, el); else nodes.current.delete(it.id); }}
            className={`tw-gridw${isDrag ? " is-lifted" : ""}`} style={style} aria-label={w.title}
            onPointerMove={isDrag ? move : undefined} onPointerUp={isDrag ? end : undefined} onPointerCancel={isDrag ? end : undefined}>
            <header className="tw-gridw__head" onPointerDown={(e) => begin(e, it.id, "move")}>
              {editable && !stacked && (
                <button type="button" className="tw-gridw__grip" aria-label={`Move or resize ${w.title}`}
                  aria-describedby={helpId} onKeyDown={(e) => onHandleKey(e, it.id)}>
                  <Icon name="grip" size={14} />
                </button>
              )}
              <div className="tw-gridw__titles">
                <h3 className="tw-gridw__title">{w.title}</h3>
                {(w.subtitle || w.updatedAt !== undefined) && (
                  <span className="tw-sub tw-gridw__sub">
                    {w.subtitle}{w.subtitle && w.updatedAt !== undefined && " · "}
                    {w.updatedAt !== undefined && <Freshness compact updatedAt={w.updatedAt} staleAfter={w.staleAfter} onRefresh={w.onRefresh} refreshing={w.refreshing} error={w.error} />}
                  </span>
                )}
              </div>
              <div className="tw-gridw__actions">
                {w.actions}
                {items.length > 0 && (
                  <Menu align="end" items={items} trigger={(p) => (
                    <button {...p} type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm" aria-label={`${w.title} options`}><Icon name="more" /></button>
                  )} />
                )}
              </div>
            </header>
            <div className="tw-gridw__body">{w.content}</div>
            {editable && !stacked && (
              <span className="tw-gridw__resize" aria-hidden="true" onPointerDown={(e) => begin(e, it.id, "resize")} />
            )}
          </section>
        );
      })}
      <span id={helpId} className="tw-sr">Arrow keys move the widget. Shift with the arrow keys resizes it.</span>
      <span className="tw-sr" aria-live="polite">{announce}</span>
      {fullWidget && <FullScreenPanel title={fullWidget.title} subtitle={fullWidget.subtitle} onClose={() => setFull(null)}>{fullWidget.content}</FullScreenPanel>}
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "widget";
