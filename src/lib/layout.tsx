import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { useEscape, useScrollLock } from "./a11y";
import { useStrings } from "./strings";

/* ---------- Stack / Grid ---------- */
type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
const sp = (n?: Space) => (n === undefined ? undefined : `${n * 4}px`);

/** Flex row or column with a gap. Spacing steps are multiples of 4px: gap={3} is 12px. */
export function Stack({ as: As = "div", direction = "column", gap = 3, align, justify, wrap, className, style, children }: {
  as?: ElementType; direction?: "row" | "column"; gap?: Space;
  align?: CSSProperties["alignItems"]; justify?: CSSProperties["justifyContent"]; wrap?: boolean;
  className?: string; style?: CSSProperties; children: ReactNode;
}) {
  return (
    <As className={className} style={{ display: "flex", flexDirection: direction, gap: sp(gap), alignItems: align, justifyContent: justify, flexWrap: wrap ? "wrap" : undefined, minWidth: 0, ...style }}>
      {children}
    </As>
  );
}

/** CSS grid. Give `columns` for a fixed count, or `minChildWidth` to fit as many as the width allows. */
export function Grid({ as: As = "div", columns, minChildWidth, gap = 4, className, style, children }: {
  as?: ElementType; columns?: number | string; minChildWidth?: number; gap?: Space; className?: string; style?: CSSProperties; children: ReactNode;
}) {
  const tpl = minChildWidth ? `repeat(auto-fill, minmax(min(${minChildWidth}px, 100%), 1fr))` : typeof columns === "number" ? `repeat(${columns}, minmax(0, 1fr))` : columns;
  return <As className={className} style={{ display: "grid", gridTemplateColumns: tpl, gap: sp(gap), ...style }}>{children}</As>;
}

/* ---------- AppShell ---------- */
type Shell = { navOpen: boolean; setNavOpen: (v: boolean) => void };
const ShellCtx = createContext<Shell>({ navOpen: false, setNavOpen: () => {} });
export const useAppShell = () => useContext(ShellCtx);

/**
 * Page frame: sidebar, top bar and content. Below 760px the sidebar becomes a slide-in panel
 * opened from the top bar's menu button, and `tabs` (BottomTabs) shows along the bottom.
 */
export function AppShell({ sidebar, topbar, tabs, children }: { sidebar?: ReactNode; topbar?: ReactNode; tabs?: ReactNode; children: ReactNode }) {
  const [navOpen, setNavOpenRaw] = useState(false);
  const setNavOpen = useCallback((v: boolean) => setNavOpenRaw(v), []);
  useEscape(navOpen, () => setNavOpenRaw(false));
  useScrollLock(navOpen);
  return (
    <ShellCtx.Provider value={{ navOpen, setNavOpen }}>
      <div className={`tw-shell${tabs ? " tw-shell--tabs" : ""}`} data-nav={navOpen ? "open" : undefined}>
        {sidebar && <div className="tw-shell__side" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setNavOpenRaw(false); }}>{sidebar}</div>}
        {sidebar && <div className="tw-shell__scrim" onClick={() => setNavOpenRaw(false)} />}
        <div className="tw-shell__main">
          {topbar}
          <main className="tw-shell__content">{children}</main>
        </div>
        {tabs && <div className="tw-shell__tabs">{tabs}</div>}
      </div>
    </ShellCtx.Provider>
  );
}

/** Bar across the top of the content. Shows a menu button on small screens when inside an AppShell with a sidebar. */
export function TopBar({ title, left, actions, sticky = true }: { title?: ReactNode; left?: ReactNode; actions?: ReactNode; sticky?: boolean }) {
  const str = useStrings();
  const { navOpen, setNavOpen } = useAppShell();
  return (
    <header className={`tw-topbar${sticky ? " is-sticky" : ""}`}>
      <button type="button" className="tw-btn tw-btn--ghost tw-btn--icon tw-btn--sm tw-topbar__menu" aria-label={str.openMenu} aria-expanded={navOpen}
        onClick={() => setNavOpen(!navOpen)}><Icon name="sidebar" /></button>
      {left}
      {title && <div className="tw-topbar__title">{title}</div>}
      {actions && <div className="tw-topbar__actions">{actions}</div>}
    </header>
  );
}

/* ---------- BottomTabs ---------- */
/** Phone navigation along the bottom edge. 3 to 5 items. Hidden above 760px when used inside AppShell. */
export function BottomTabs<T extends string>({ items, value, onChange }: {
  items: { id: T; label: string; icon: IconName; badge?: number }[]; value: T; onChange: (v: T) => void;
}) {
  const str = useStrings();
  return (
    <nav className="tw-btabs" aria-label={str.mainNav}>
      {items.map((i) => (
        <button key={i.id} type="button" className="tw-btabs__item" aria-current={value === i.id ? "page" : undefined} onClick={() => onChange(i.id)}>
          <span className="tw-btabs__icon"><Icon name={i.icon} size={20} />{i.badge ? <span className="tw-btabs__badge tw-num">{i.badge}</span> : null}</span>
          <span>{i.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------- SplitPane ---------- */
/** Two panels with a draggable divider. Arrow keys move it by 2%, Home and End jump to the limits. */
export function SplitPane({ children, direction = "horizontal", defaultSize = 50, min = 15, max = 85, onResize, label }: {
  children: [ReactNode, ReactNode]; direction?: "horizontal" | "vertical";
  /** First panel's size in percent. */
  defaultSize?: number; min?: number; max?: number; onResize?: (size: number) => void; label?: string;
}) {
  const str = useStrings();
  const [size, setSize] = useState(defaultSize);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const update = (n: number) => { const v = clamp(n); setSize(v); onResize?.(v); };
  const horiz = direction === "horizontal";
  const onMove = (e: PointerEvent) => {
    if (!drag.current || !box.current) return;
    const r = box.current.getBoundingClientRect();
    update(horiz ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100);
  };
  const onKey = (e: KeyboardEvent) => {
    const k = horiz ? { dec: "ArrowLeft", inc: "ArrowRight" } : { dec: "ArrowUp", inc: "ArrowDown" };
    if (e.key === k.dec) { e.preventDefault(); update(size - 2); }
    else if (e.key === k.inc) { e.preventDefault(); update(size + 2); }
    else if (e.key === "Home") { e.preventDefault(); update(min); }
    else if (e.key === "End") { e.preventDefault(); update(max); }
  };
  useEffect(() => { setSize(clamp(defaultSize)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [defaultSize]);
  return (
    <div ref={box} className={`tw-split tw-split--${direction}`} style={{ ["--split" as string]: `${size}%` }}>
      <div className="tw-split__pane">{children[0]}</div>
      <div role="separator" tabIndex={0} aria-orientation={horiz ? "vertical" : "horizontal"} aria-label={label ?? str.resize}
        aria-valuenow={Math.round(size)} aria-valuemin={min} aria-valuemax={max} className="tw-split__handle"
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={onMove} onPointerUp={() => { drag.current = false; }} onKeyDown={onKey} />
      <div className="tw-split__pane">{children[1]}</div>
    </div>
  );
}
